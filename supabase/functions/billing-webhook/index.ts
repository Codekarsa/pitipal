import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.4'

// Sumopod posts to /billing-webhook/sumopod and Polar to /billing-webhook/polar.
// Both sign `id.timestamp.body` the Standard Webhooks way; only the header prefix differs.
const providers: Record<string, { prefix: string; secret: string }> = {
  sumopod: { prefix: 'svix', secret: 'SUMOPOD_WEBHOOK_SECRET' },
  polar: { prefix: 'webhook', secret: 'POLAR_WEBHOOK_SECRET' },
}
const uuid = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i
const bytes = (base64: string) => Uint8Array.from(atob(base64), c => c.charCodeAt(0))

async function isSigned(headers: Headers, prefix: string, secret: string, body: string) {
  const id = headers.get(`${prefix}-id`)
  const timestamp = headers.get(`${prefix}-timestamp`)
  const signatures = headers.get(`${prefix}-signature`)
  if (!id || !timestamp || !signatures || !(Math.abs(Date.now() / 1000 - Number(timestamp)) <= 300)) return false
  const key = await crypto.subtle.importKey('raw', bytes(secret.replace(/^whsec_/, '')),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['verify'])
  const signed = new TextEncoder().encode(`${id}.${timestamp}.${body}`)
  for (const entry of signatures.split(' ')) {
    const [version, signature] = entry.split(',')
    try {
      if (version === 'v1' && await crypto.subtle.verify('HMAC', key, bytes(signature), signed)) return true
    } catch { /* A malformed entry is not a match. */ }
  }
  return false
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('POST required', { status: 405 })
  const name = new URL(req.url).pathname.split('/').pop() ?? ''
  const provider = Object.hasOwn(providers, name) ? providers[name] : undefined
  const secret = provider && Deno.env.get(provider.secret)
  if (!provider || !secret) return new Response('Unknown provider', { status: 404 })
  try {
    const body = await req.text()
    if (!await isSigned(req.headers, provider.prefix, secret, body)) return new Response('Invalid signature', { status: 403 })
    const event = JSON.parse(body)
    const supabase = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '')

    if (name === 'sumopod') {
      const { event_type: type, data } = event
      if (!['payment.completed', 'payment.failed', 'payment.expired'].includes(type)) return new Response('Ignored')
      // Refuse unknown orders so they show as failed in Sumopod's webhook log.
      if (!uuid.test(data.order_id)) return new Response('Unknown order', { status: 404 })
      if (type === 'payment.completed') {
        const { data: found, error } = await supabase.rpc('complete_billing_order', {
          p_order_id: data.order_id, p_payment_id: data.payment_id, p_amount: data.amount,
        })
        if (error) throw error
        if (!found) return new Response('Unknown order', { status: 404 })
      } else {
        const { error } = await supabase.from('billing_orders')
          .update({ status: type.slice('payment.'.length) }).eq('id', data.order_id).eq('status', 'pending')
        if (error) throw error
      }
      return new Response('OK')
    }

    const { type, timestamp, data } = event
    const userId = data?.metadata?.user_id ?? data?.customer?.external_id
    if (!String(type).startsWith('subscription.') || !uuid.test(userId)) return new Response('Ignored', { status: 202 })
    const { error } = await supabase.rpc('save_billing_subscription', {
      p_id: data.id, p_user_id: userId, p_status: data.status, p_period_end: data.current_period_end,
      p_cancel_at_period_end: data.cancel_at_period_end, p_event_at: timestamp,
    })
    // 23503: the account was deleted, so there is nothing left to update.
    if (error && error.code !== '23503') throw error
    return new Response('OK', { status: 202 })
  } catch (error) {
    console.error(`${name} webhook failed`, error)
    return new Response('Webhook failed', { status: 500 })
  }
})
