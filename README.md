# Pitipal

A money app with pockets, spend tracking, and investment tracking. Live at [pitipal.codekarsa.com](https://pitipal.codekarsa.com).

## Stack

- Vite, React 18, TypeScript
- Tailwind CSS and shadcn/ui
- Supabase: auth, Postgres, and the `monthly-rollover`, `billing`, and `billing-webhook` edge functions
- Payments: Sumopod for QRIS, Polar for cards
- Hosted on Cloudflare

## Local development

Requires Node.js 22 and npm.

```sh
npm ci
npm run dev        # http://localhost:8080
```

The app reads `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `GA_MEASUREMENT_ID` from the
process environment when Vite starts or builds (see `vite.config.ts`). See
`.env.example` for the variables used by the scripts. Never commit credentials.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server on port 8080 |
| `npm run lint` | Run ESLint |
| `npx vite build` | Frontend-only production build |
| `npm run build` | Runs `db:sync` first, then builds. `db:sync` applies pending migrations and the seed when `SUPABASE_DB_URL` is set, except in Cloudflare Pages builds of branches other than `main` |
| `npm run db:sync` | Check and apply Supabase migrations and seed |
| `npm run test:e2e` | Playwright browser tests, local Supabase only |

## Project layout

- `src/components/<feature>/`: UI grouped by feature (auth, dashboard, pockets, portfolio, transactions, settings, landing); `src/components/ui/` holds shadcn components
- `src/pages/`, `src/hooks/`, `src/lib/`, `src/utils/`
- `src/integrations/supabase/`: client and generated types
- `supabase/migrations/`, `supabase/seed.sql`, `supabase/functions/`
- `scripts/`: database sync and audit scripts
- `tests/`: Playwright specs and database tests

## Contributing

Agent and contributor rules are in [CLAUDE.md](CLAUDE.md).

## Currency onboarding and browser tests

Apply `supabase/migrations/20261120000000_require_currency_choice.sql` before deploying
the currency-first UI. It removes the default currency for future profiles without
changing existing preferences. New accounts choose a currency before entering amounts.
The dashboard checklist uses account-wide pocket and transaction records, not the
currently selected month, and disappears when both steps are complete.

Run the app against a migrated **local** Supabase instance, install Chromium with
`npx playwright install chromium`, and run `npm run test:e2e` with these environment
variables supplied securely:

- `E2E_BASE_URL`: the running app's URL.
- `E2E_SUPABASE_URL`: the local Supabase API URL.
- `E2E_SUPABASE_SERVICE_ROLE_KEY`: the local admin key, used only to create and clean up disposable test users.
- `E2E_CHROME_PATH` (optional): an existing Chromium executable instead of Playwright's download.

Tests refuse non-loopback Supabase URLs. They cover required currency selection,
failed profile loading/saving and retry, persistence, live checklist updates,
month navigation, and existing USD users. Never provide production credentials.

## Monthly budgets and transaction workflows

The updated UI requires `supabase/migrations/20261121000000_monthly_budget_planning.sql`.
Before deploying to an existing database, run the read-only
`scripts/audit-monthly-budgets.sql` and review any duplicate lineages or historical
allowances. The migration preserves historical totals as base allowances with zero
known carry; it does not guess a split or merge/delete existing records. Apply only
pending migrations through your normal migration process; do not replay old ones.

Deploy the updated `monthly-rollover` edge function with the migration. Scheduled
calls now require a service-role bearer, not the public anon key. A trusted operator
must securely configure the server-only `app.settings.supabase_service_role_key`
setting used by the rollover cron jobs. Never put it in browser environment variables
or commit credentials. Existing cron jobs are updated by the migration; check their
deployed execution separately. Frontend-only deployment is insufficient.

Monthly allowance is base budget + confirmed carry. Future plans contain base amounts
only until rollover runs for that month. Copying a plan preserves existing destination
overrides. Budget edits default to one month; future scope changes base amounts only,
not metadata or rollover rules. Past monthly budgets are read-only in the editor.

`npm run test:e2e` also covers repeated saves, multi-date bulk entry, monthly planning
and CSV validation/mapping/retries. With the same local credentials plus
`E2E_SUPABASE_DB_URL` (local PostgreSQL URL) and `E2E_SUPABASE_ANON_KEY`, run
`npx tsx --test tests/monthly-budget.test.ts` for the real database/RPC and edge-handler
regressions. All fixtures are disposable; these tests reject non-loopback backends.
Use `npx vite build` for a frontend-only build; `npm run build` also invokes DB sync.

## Plans and payments

Every account gets 30 days of everything, then moves to the free plan unless it pays.
Existing accounts start their 30 days when
`supabase/migrations/20261230000000_plans_and_billing.sql` is applied. The database
enforces the pocket, future-month, card and investment limits. Only the app applies the
3-month history, bulk entry and CSV import limits: export and card debt need the older
rows, and the database cannot tell a bulk save from single ones. No plan change deletes
records.

Release in this order, because the new app cannot load pockets without the migration:

1. Apply the migration.
2. Set the function secrets below, then deploy `billing` and `billing-webhook`.
3. Point the Sumopod and Polar webhooks at `billing-webhook`, as described below. Without
   them a payment gives no access.
4. Deploy the frontend.

A payment option appears only when all of its secrets are set, so QRIS and cards can open
separately. Set these as Supabase edge function secrets, never as frontend variables:

| Secret | Value |
| --- | --- |
| `APP_URL` | The app's address, without a trailing slash |
| `SUMOPOD_API_KEY`, `SUMOPOD_WEBHOOK_SECRET` | From the Sumopod project; the webhook secret is the Signing Secret (`whsec_...`) |
| `POLAR_ACCESS_TOKEN`, `POLAR_WEBHOOK_SECRET` | From the Polar organization |
| `POLAR_MONTHLY_PRODUCT_ID`, `POLAR_YEARLY_PRODUCT_ID` | The two Polar products described below |
| `SUMOPOD_API_URL` | Sandbox only: `https://api-pay-sandbox.sumopod.com` |
| `POLAR_API_URL` | Sandbox only: `https://sandbox-api.polar.sh` |

Point the Sumopod webhook at `<SUPABASE_URL>/functions/v1/billing-webhook/sumopod`. In
Polar, add a webhook with API version `2026-10` and all `subscription.*` events at
`<SUPABASE_URL>/functions/v1/billing-webhook/polar`.

Prices live in `supabase/functions/billing/index.ts`, and the app reads them from there.
People whose currency setting is rupiah pay in rupiah; everyone else pays in US dollars.
Create two Polar products with matching prices, and include tax in them so checkout
charges what the app shows:

| Polar product | USD | IDR |
| --- | --- | --- |
| Monthly | $5 | Rp 29,000 |
| Yearly | $30 | Rp 174,000 |

`npx tsx --test tests/plans-billing.test.ts` checks the limits, payments and
subscription events against local Supabase, with the same variables as the monthly
budget tests.
