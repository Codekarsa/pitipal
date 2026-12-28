# Pitipal

A money app with pockets, spend tracking, and investment tracking. Live at https://pitipal.codekarsa.com.

Project brief (goal, approver, constraints, current focus): https://app.notion.com/p/444f77daeb6481afa221f0099296ce6b
Read the brief before working here.

## How work is tracked

- Tasks live in Notion (Personal OS, Tasks database). GitHub issues are not used.
- Each role works from its Notion task and writes its handoff there.
- Arief approves and merges every pull request. Nobody else merges, deploys, or releases.

## Stack

- Vite, React 18, TypeScript, Tailwind CSS, shadcn/ui
- Supabase: auth, Postgres, and the `monthly-rollover` edge function
- Hosted on Cloudflare

## Commands

Node.js 22 and npm.

```sh
npm ci              # install
npm run dev         # dev server on http://localhost:8080
npm run lint        # ESLint
npx vite build      # frontend-only build; use this to check that the app builds
npm run test:e2e    # Playwright browser tests, local Supabase only
```

Database-backed regression tests: `npx tsx --test tests/monthly-budget.test.ts`.
The README lists the environment variables each test run needs.

`npm run lint` reports existing errors on `main` (61 problems as of December 2026).
Do not add new ones, and do not fix the old ones inside an unrelated task.

The app reads `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `GA_MEASUREMENT_ID` from the
process environment at dev and build time (see `vite.config.ts`).

## Rules for this repo

- **Do not run `npm run build` or `npm run db:sync`** unless Arief asks. Both run
  `scripts/db-sync.ts`, which applies pending migrations and the seed to whatever
  database `SUPABASE_DB_URL` points at. Use `npx vite build` instead.
- **Tests run against a local Supabase only.** The test suites refuse non-loopback
  backends. Never use production credentials, and never point a script or test at the
  production database.
- **Migrations are additive.** Add a new file in `supabase/migrations/`; never edit or
  replay an applied one. A schema change is a design decision: ask Arief first.
- **The `monthly-rollover` edge function ships with its migration.** A frontend-only
  deploy is not enough when either changes. Say so in the handoff.
- **Secrets stay out of the repo, logs, PRs, and screenshots.** `.env*` files are
  ignored by git; keep it that way.
- **Work on a branch, open a pull request, never push to `main`.** Branch names:
  `feat/<short-description>`, `fix/<short-description>`, `chore/<short-description>`.
  Link the Notion task in the PR body.
- **Keep the code structure as it is.** UI is grouped by feature under
  `src/components/<feature>/`, shared UI in `src/components/ui/`, shared logic in
  `src/lib/`, `src/hooks/`, and `src/utils/`.
- **Follow the existing design system.** Handle loading, empty, and error states.
  No `any` types.
- `src/integrations/supabase/types.ts` is generated from the database schema. Do not
  edit it by hand.
