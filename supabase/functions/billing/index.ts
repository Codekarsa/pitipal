import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.4'

// Rupiah prices. The app shows these, so the Polar product must match card_1_year.
const qrisPasses: Record<string, { amount: number; days: number }> = {
  qris_30_days: { amount: 29000, days: 30 },
  qris_1_year: { amount: 249000, days: 365 },
}
const cardAmount = 249000

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: cors })

async function post(url: string, headers: Record<string, string>, body: unknown) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10000),
  })
  if (!response.ok) throw new Error(`${new URL(url).host} returned ${response.status}: ${(await response.text()).slice(0, 500)}`)
  return await response.json()
}

const polar = (path: string, body: unknown) =>
  post(`${Deno.env.get('POLAR_API_URL') ?? 'https://api.polar.sh'}${path}`, {
    'Authorization': `Bearer ${Deno.env.get('POLAR_ACCESS_TOKEN')}`,
    'Polar-Version': '2026-10',
  }, body)

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors })
  if (req.method !== 'POST') return reply({ error: 'POST required' }, 405)
  try {
    const appUrl = Deno.env.get('APP_URL')
    const sumopodKey = Deno.env.get('SUMOPOD_API_KEY')
    const polarProduct = Deno.env.get('POLAR_PRODUCT_ID')
    // Without its webhook secret a payment would never give access, so do not offer it.
    const qrisReady = Boolean(appUrl && sumopodKey && Deno.env.get('SUMOPOD_WEBHOOK_SECRET'))
    const cardReady = Boolean(appUrl && polarProduct && Deno.env.get('POLAR_ACCESS_TOKEN') && Deno.env.get('POLAR_WEBHOOK_SECRET'))

    const supabase = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '')
    const token = (req.headers.get('authorization') ?? '').replace(/^Bearer /i, '')
    const { data: { user } } = await supabase.auth.getUser(token)
    if (!user) return reply({ error: 'Sign in again to manage your plan.' }, 401)

    const { action, option } = await req.json()
    const planUrl = `${appUrl}/settings?tab=plan`

    if (action === 'options') {
      return reply({
        options: [
          ...(qrisReady ? Object.entries(qrisPasses).map(([id, pass]) => ({ id, amount: pass.amount })) : []),
          ...(cardReady ? [{ id: 'card_1_year', amount: cardAmount }] : []),
        ],
      })
    }

    if (action === 'portal' && cardReady) {
      const session = await polar('/v1/customer-sessions/', { external_customer_id: user.id, return_url: planUrl })
      return reply({ url: session.customer_portal_url })
    }

    const pass = Object.hasOwn(qrisPasses, String(option)) ? qrisPasses[option] : undefined
    if (action !== 'checkout' || !(pass ? qrisReady : option === 'card_1_year' && cardReady)) {
      return reply({ error: 'This payment option is not available.' }, 400)
    }

    const [plan, subscriptions] = await Promise.all([
      supabase.from('user_plans').select('trial_ends_at, paid_until').eq('user_id', user.id).single(),
      supabase.from('billing_subscriptions').select('id').eq('user_id', user.id).in('status', ['active', 'trialing', 'past_due']),
    ])
    if (plan.error) throw plan.error
    if (subscriptions.error) throw subscriptions.error
    if (subscriptions.data.length > 0) return reply({ error: 'You already have a yearly card plan.' }, 409)

    if (pass) {
      const order = await supabase.from('billing_orders').insert({ user_id: user.id, ...pass }).select('id').single()
      if (order.error) throw order.error
      try {
        const payment = await post(`${Deno.env.get('SUMOPOD_API_URL') ?? 'https://api-pay.sumopod.com'}/api/v1/payments`,
          { 'X-Api-Key': sumopodKey! }, {
            order_id: order.data.id,
            amount: pass.amount,
            currency: 'IDR',
            payment_method_type_code: 'QRIS',
            success_return_url: `${planUrl}&checkout=${order.data.id}`,
            cancel_return_url: planUrl,
          })
        return reply({ url: payment.payment_link_url })
      } catch (error) {
        await supabase.from('billing_orders').update({ status: 'failed' }).eq('id', order.data.id).eq('status', 'pending')
        throw error
      }
    }

    // The card is first charged when the trial or prepaid time runs out.
    const until = Math.max(...[plan.data.trial_ends_at, plan.data.paid_until].map(value => value ? Date.parse(value) : 0))
    const daysLeft = Math.ceil((until - Date.now()) / 86400000)
    // Polar's longest trial. A shorter one would charge the card too early.
    if (daysLeft > 1000) return reply({ error: 'You already have more than 1,000 paid days left. Add a card later.' }, 409)
    const checkout = await polar('/v1/checkouts/', {
      products: [polarProduct],
      external_customer_id: user.id,
      customer_email: user.email,
      customer_ip_address: req.headers.get('x-forwarded-for')?.split(',')[0].trim() || undefined,
      metadata: { user_id: user.id },
      success_url: `${planUrl}&checkout=card`,
      return_url: planUrl,
      ...(daysLeft > 0 ? { trial_interval: 'day', trial_interval_count: daysLeft } : { allow_trial: false }),
    })
    return reply({ url: checkout.url })
  } catch (error) {
    console.error('billing failed', error)
    return reply({ error: 'The payment page could not be opened. Try again in a moment.' }, 502)
  }
})
