// Disposable local stack only. Run: npx tsx --test tests/plans-billing.test.ts
// Required: the same E2E_SUPABASE_* variables as tests/monthly-budget.test.ts.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHmac, randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import pg from 'pg'
import { transpileModule, ModuleKind, ScriptTarget } from 'typescript'

const dbUrl = process.env.E2E_SUPABASE_DB_URL
const apiUrl = process.env.E2E_SUPABASE_URL
const serviceKey = process.env.E2E_SUPABASE_SERVICE_ROLE_KEY
const anonKey = process.env.E2E_SUPABASE_ANON_KEY
if (!dbUrl || !apiUrl || !serviceKey || !anonKey) {
  throw new Error('Set E2E_SUPABASE_DB_URL, E2E_SUPABASE_URL, E2E_SUPABASE_SERVICE_ROLE_KEY and E2E_SUPABASE_ANON_KEY for local plan tests.')
}
for (const value of [dbUrl, apiUrl]) {
  assert.ok(['127.0.0.1', 'localhost', '[::1]'].includes(new URL(value).hostname), 'Only the disposable local database/API is allowed')
}
const db = new pg.Pool({ connectionString: dbUrl })
const options = { auth: { persistSession: false, autoRefreshToken: false } }
const admin = createClient(apiUrl, serviceKey, options)
const users: string[] = []

async function account() {
  const email = `plans-${randomUUID()}@pitipal.test`, password = `Local-test-${randomUUID()}`
  const created = await admin.auth.admin.createUser({ email, password, email_confirm: true })
  assert.equal(created.error, null)
  const id = created.data.user!.id
  users.push(id)
  const client = createClient(apiUrl!, anonKey!, options)
  assert.equal((await client.auth.signInWithPassword({ email, password })).error, null)
  return { id, client }
}
const endTrial = (id: string) => db.query(`update user_plans set trial_ends_at=now()-interval '1 minute' where user_id=$1`, [id])
const plan = async (client: SupabaseClient) => (await client.rpc('get_my_plan')).data
const daysLeft = (date: string) => Math.round((Date.parse(date) - Date.now()) / 86400000)

const { current, next } = (await db.query(`select to_char(now() at time zone 'utc','YYYY-MM') current,
  to_char(date_trunc('month',(now() at time zone 'utc')+interval '14 hours')+interval '1 month','YYYY-MM') next`)).rows[0]
// The same two-row insert the Create Pocket dialog sends.
async function addPocket(client: SupabaseClient, user_id: string, name: string, over: object = {}) {
  const root = randomUUID(), id = randomUUID()
  const shared = { user_id, name, budget_amount: 1000, pocket_type: 'expense', auto_renew: true, ...over }
  const { error } = await client.from('budget_pockets').insert([
    { ...shared, id: root, is_template: true, month_year: null },
    { ...shared, id, parent_pocket_id: root, is_template: false, month_year: current, ...over },
  ])
  return { id, root, error }
}
const spend = (client: SupabaseClient, user_id: string, over: object) =>
  client.from('transactions').insert({ user_id, amount: 10, type: 'expense', category: 'Test', ...over }).select('id').single()

test('plans, limits and billing', async t => {
  try {
    await t.test('a new account has a 30-day trial that its owner cannot extend', async () => {
      const { id, client } = await account()
      const mine = await plan(client)
      assert.equal(mine.full_access, true)
      assert.equal(daysLeft(mine.trial_ends_at), 30)
      await endTrial(id)
      assert.ok((await client.from('user_plans').update({ trial_ends_at: '2099-01-01' }).eq('user_id', id)).error)
      assert.ok((await client.from('billing_subscriptions').insert({ id: 'x', user_id: id, status: 'active', event_at: '2026-01-01' })).error)
      assert.ok((await client.rpc('complete_billing_order', { p_order_id: randomUUID(), p_payment_id: 'x', p_amount: 1 })).error)
      assert.equal((await plan(client)).full_access, false)
    })

    await t.test('the free plan takes 3 spending pockets, and income does not count', async () => {
      const { id, client } = await account()
      await endTrial(id)
      assert.equal((await addPocket(client, id, 'Salary', { pocket_type: 'income' })).error, null)
      for (const name of ['A', 'B', 'C']) assert.equal((await addPocket(client, id, name)).error, null)
      assert.match((await addPocket(client, id, 'D')).error!.message, /includes 3 spending pockets/)
      const salary = (await client.from('budget_pockets').select('id').eq('name', 'Salary').eq('is_template', false).single()).data!
      assert.match((await client.from('budget_pockets').update({ pocket_type: 'expense' }).eq('id', salary.id)).error!.message, /includes 3/)
      const c = (await client.from('budget_pockets').select('id').eq('name', 'C').eq('is_template', false).single()).data!
      assert.equal((await client.from('budget_pockets').update({ is_active: false }).eq('id', c.id)).error, null)
      assert.equal((await addPocket(client, id, 'D')).error, null)
      assert.match((await client.from('budget_pockets').update({ is_active: true }).eq('id', c.id)).error!.message, /includes 3/)
    })

    await t.test('after a trial, extra pockets lock until chosen or paid for, and keep repeating', async () => {
      const { id, client } = await account()
      const pockets = []
      for (const name of ['A', 'B', 'C', 'D', 'E']) pockets.push(await addPocket(client, id, name))
      const [a, , , d, e] = pockets
      const old = (await spend(client, id, { pocket_id: e.id })).data!
      assert.deepEqual((await client.rpc('get_my_locked_pockets', { target_month: current })).data, [])
      await endTrial(id)
      const locked = async () => ((await client.rpc('get_my_locked_pockets', { target_month: current })).data as string[]).sort()
      assert.deepEqual(await locked(), [d.id, e.id].sort())

      assert.match((await spend(client, id, { pocket_id: e.id })).error!.message, /locked/)
      assert.match((await client.rpc('set_monthly_pocket_budget', { pocket_id: e.id, base_amount: 5 })).error!.message, /locked/)
      assert.equal((await spend(client, id, { pocket_id: a.id })).error, null)
      // Correcting or removing an older record in a locked pocket still works.
      assert.equal((await client.from('transactions').update({ amount: 25 }).eq('id', old.id)).error, null)
      assert.equal(Number((await client.from('budget_pockets').select('current_amount').eq('id', e.id).single()).data!.current_amount), 25)

      assert.equal((await client.rpc('set_my_free_pockets', { pocket_ids: [e.id] })).error, null)
      assert.equal((await locked()).includes(e.id), false)
      assert.equal((await locked()).length, 2)
      assert.ok((await client.rpc('set_my_free_pockets', { pocket_ids: pockets.map(p => p.id) })).error)

      const rolled = await admin.rpc('generate_monthly_pocket_instance', { template_pocket_id: d.root, target_month: next })
      assert.equal(rolled.error, null)
      await db.query(`update user_plans set paid_until=now()+interval '1 day' where user_id=$1`, [id])
      assert.deepEqual(await locked(), [])
      assert.equal((await spend(client, id, { pocket_id: d.id })).error, null)
    })

    await t.test('cards, investments and future months need full access', async () => {
      const { id, client } = await account()
      const card = await client.from('credit_card_accounts').insert({ user_id: id, account_name: 'Visa', institution_name: 'Bank', card_type: 'visa' }).select('id').single()
      assert.equal(card.error, null)
      const bought = (await spend(client, id, { credit_card_account_id: card.data!.id })).data!
      await addPocket(client, id, 'A')
      const planned = await addPocket(client, id, 'Planned', { month_year: next })
      assert.equal(planned.error, null)
      const invested = await addPocket(client, id, 'Stocks', { pocket_type: 'investment' })
      assert.equal(invested.error, null)
      await endTrial(id)
      assert.match((await client.rpc('set_monthly_pocket_budget', { pocket_id: planned.id, base_amount: 5 })).error!.message, /future months/)
      assert.match((await client.rpc('set_monthly_pocket_budget', { pocket_id: invested.id, base_amount: 5 })).error!.message, /paid plan/)
      assert.equal((await client.from('budget_pockets').update({ is_active: false }).eq('id', invested.id)).error, null)
      assert.match((await spend(client, id, { credit_card_account_id: card.data!.id })).error!.message, /paid plan/)
      assert.match((await spend(client, id, { type: 'investment' })).error!.message, /paid plan/)
      assert.match((await client.from('credit_card_accounts').update({ account_name: 'X' }).eq('id', card.data!.id)).error!.message, /paid plan/)
      assert.match((await client.from('investment_accounts').insert({ user_id: id, account_name: 'X', institution_name: 'X', account_type: 'brokerage' })).error!.message, /paid plan/)
      assert.match((await client.rpc('plan_budget_months', { source_month: current, target_months: [next] })).error!.message, /future months/)
      assert.match((await addPocket(client, id, 'Later', { month_year: next })).error!.message, /future months/)
      assert.equal((await client.from('transactions').update({ amount: 11 }).eq('id', bought.id)).error, null)
      assert.equal((await client.from('credit_card_accounts').update({ current_balance: 11 }).eq('id', card.data!.id)).error, null)
      assert.equal((await client.from('credit_card_accounts').select('id')).data!.length, 1)
      assert.equal((await client.from('transactions').delete().eq('id', bought.id)).error, null)
      assert.equal((await client.from('credit_card_accounts').delete().eq('id', card.data!.id)).error, null)
    })

    // The real handler runs here with real signatures against the real database.
    const secret = `whsec_${Buffer.from('local-webhook-signing-key').toString('base64')}`
    let handler: (request: Request) => Promise<Response>
    const source = readFileSync('supabase/functions/billing-webhook/index.ts', 'utf8').replace(/^import .*\n/, '')
    const js = transpileModule(source, { compilerOptions: { module: ModuleKind.None, target: ScriptTarget.ES2022 } }).outputText
    const env: Record<string, string> = { SUMOPOD_WEBHOOK_SECRET: secret, POLAR_WEBHOOK_SECRET: secret }
    new Function('Deno', 'createClient', 'console', js)(
      { env: { get: (key: string) => env[key] }, serve: (fn: typeof handler) => { handler = fn } }, () => admin, { error() {} })
    async function send(provider: string, event: object, { age = 0, key = secret } = {}) {
      const body = JSON.stringify(event), id = randomUUID(), timestamp = Math.floor(Date.now() / 1000) - age
      const signature = createHmac('sha256', Buffer.from(key.slice(6), 'base64')).update(`${id}.${timestamp}.${body}`).digest('base64')
      const prefix = provider === 'sumopod' ? 'svix' : 'webhook'
      return (await handler(new Request(`http://localhost/billing-webhook/${provider}`, { method: 'POST', body, headers: {
        [`${prefix}-id`]: id, [`${prefix}-timestamp`]: String(timestamp), [`${prefix}-signature`]: `v1,bm90LWl0 v1,${signature}`,
      } }))).status
    }

    await t.test('a QRIS payment adds its days once, after the remaining trial', async () => {
      const { id, client } = await account()
      const order = (await db.query(`insert into billing_orders(user_id,amount,days) values($1,29000,30) returning id`, [id])).rows[0].id
      const paid = { event_type: 'payment.completed', data: { order_id: order, payment_id: 'p1', amount: 29000 } }
      assert.equal(await send('sumopod', paid, { key: `whsec_${Buffer.from('wrong').toString('base64')}` }), 403)
      assert.equal(await send('sumopod', paid, { age: 600 }), 403)
      assert.equal(await send('sumopod', { ...paid, data: { ...paid.data, amount: 28999 } }), 500)
      assert.equal(await send('sumopod', { ...paid, data: { ...paid.data, order_id: randomUUID() } }), 404)
      assert.equal((await plan(client)).paid_until, null)
      // A payment can land after its link was reported expired.
      assert.equal(await send('sumopod', { event_type: 'payment.expired', data: { order_id: order } }), 200)
      assert.deepEqual(await Promise.all([send('sumopod', paid), send('sumopod', paid)]), [200, 200])
      assert.equal(await send('sumopod', { event_type: 'payment.expired', data: { order_id: order } }), 200)
      assert.equal((await client.from('billing_orders').select('status').single()).data!.status, 'completed')
      assert.equal(daysLeft((await plan(client)).paid_until), 60)
      await endTrial(id)
      assert.equal((await plan(client)).full_access, true)
    })

    await t.test('a card subscription gives access until Polar ends it, whatever the event order', async () => {
      const { id, client } = await account()
      await endTrial(id)
      const event = (type: string, status: string, timestamp: string, cancel = false) => ({ type, timestamp, data: {
        id: `sub-${id}`, status, current_period_end: '2027-12-30T00:00:00Z', cancel_at_period_end: cancel, metadata: { user_id: id }, customer: { external_id: id },
      } })
      assert.equal(await send('polar', event('subscription.active', 'active', '2026-12-30T01:00:00Z')), 202)
      assert.equal((await plan(client)).full_access, true)
      assert.equal(await send('polar', event('subscription.canceled', 'active', '2026-12-30T02:00:00Z', true)), 202)
      const cancelled = await plan(client)
      assert.equal(cancelled.full_access, true)
      assert.equal(cancelled.subscription.cancel_at_period_end, true)
      assert.equal(await send('polar', event('subscription.revoked', 'canceled', '2026-12-30T04:00:00Z')), 202)
      assert.equal(await send('polar', event('subscription.updated', 'active', '2026-12-30T03:00:00Z')), 202)
      assert.equal((await plan(client)).full_access, false)
      const unknown = event('subscription.active', 'active', '2026-12-30T05:00:00Z')
      unknown.data.metadata.user_id = randomUUID()
      unknown.data.id = `sub-${randomUUID()}`
      assert.equal(await send('polar', unknown), 202)
    })
  } finally {
    await db.query('delete from transactions where user_id=any($1::uuid[])', [users])
    await db.query('update budget_pockets set parent_pocket_id=null where user_id=any($1::uuid[])', [users])
    for (const id of users) assert.equal((await admin.auth.admin.deleteUser(id)).error, null)
    await db.end()
  }
})
