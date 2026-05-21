# Pangera Performance OS

A masterpiece-grade KPI dashboard for tracking Pangera's 5-year plan (2026–2030). Built around the actual numbers from `PANGERA_5YearPlan_2026_05_v5.xlsx`, with AI-powered insights, journal-driven monthly summaries, and buyback milestone tracking.

## What this does

- **Pod cluster dashboard** — circular metric groups, soft sage aesthetic, glass detail panel
- **Table view** — every metric × every period, with monthly/quarterly/annual toggle and year-over-year comparison
- **AI insights** (powered by Claude) — explains *why* a metric is where it is and what to do about it
- **Journal** — capture context per metric, with sentiment tagging
- **Monthly AI summaries** — Claude reads metrics + journal entries and writes a founder-ready monthly review
- **Buyback milestones** — live tracking of TTM revenue vs the three tranche thresholds (3M/35%, 6M/55%, 9M/70% AED)

---

## Deployment with Claude Code

This is the recommended setup — Claude Code lets Claude run the install, seed, and dev server for you.

### 1. Install Claude Code (if you haven't)

```bash
npm install -g @anthropic-ai/claude-code
```

You'll need Node 18+.

### 2. Get the project

Extract `pangera-os.zip` to a folder, then open it:

```bash
cd ~/path/to/pangera-os
claude
```

### 3. Set up your API key

In the Claude Code session, run:

```
> Copy .env.example to .env, then edit it: paste my Anthropic API key on the ANTHROPIC_API_KEY line.
```

Claude Code will do this and ask you to paste the key. Get one at console.anthropic.com.

### 4. One-shot setup

```
> Run `npm run setup` then `npm run dev`.
```

This will:
- `npm install` all dependencies
- `prisma generate` (build Prisma client)
- `prisma db push` (create the SQLite schema)
- Seed with the full 5-year plan from your Excel
- Start the dev server at http://localhost:3000

### 5. Live edits

You can now ask Claude Code to extend it. Examples:

```
> Add a new metric group called "I.M.P.A.C.T Phases" with metrics for each of the six phases.

> Change the dashboard center pod to show YTD progress instead of MTD.

> Add a "Slack digest" cron route that posts the daily metric status to a webhook.

> Build a comparison view that overlays this month vs the same month last year on every chart.
```

---

## Manual setup (without Claude Code)

```bash
cp .env.example .env
# edit .env, add your ANTHROPIC_API_KEY

npm install
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
```

Open http://localhost:3000

---

## Project structure

```
pangera-os/
├── app/
│   ├── page.tsx              # Dashboard (pod cluster + glass panel)
│   ├── table/page.tsx        # Full performance table with comparison
│   ├── metric/[id]/page.tsx  # Single-metric drill-down
│   ├── journal/page.tsx      # Journal + monthly summary generator
│   ├── milestones/page.tsx   # Buyback tranche tracker
│   └── api/
│       ├── insights/         # AI: "Why is this metric here?"
│       ├── summary/          # AI: Monthly review generator
│       ├── journal/          # CRUD for journal entries
│       └── actuals/          # CRUD for monthly actuals
├── components/               # All UI components
├── lib/
│   ├── db.ts                 # Prisma client singleton
│   ├── ai.ts                 # Anthropic SDK wrapper
│   ├── queries.ts            # Common queries
│   └── utils.ts              # fmt, pct, status helpers
├── prisma/
│   ├── schema.prisma         # Data model
│   └── seed.ts               # Full 5-year plan seed
└── .env.example
```

---

## Key product features

### Dashboard (`/`)
- **Top stats**: the 4 core metrics for the current period
- **Period switcher**: Monthly / Quarterly / Annual, plus a period dropdown
- **Left column**: group progress bars + owner load
- **Center**: pod cluster — center pod = overall progress, satellite pods = groups (click to inspect)
- **Right**: glass detail panel — plan/actual, mini-chart, status, AI insight CTA, journal entry shortcut

### Table view (`/table`)
- Every metric grouped by category
- Switch period type (month/quarter/year)
- Switch fiscal year (2026–2030)
- **Compare years** — choose any second year, deltas appear under each cell with up/down arrows
- Sticky first column (metric name)
- Color-coded cells based on % vs plan
- Year total + % of plan in the rightmost column

### Metric detail (`/metric/[id]`)
- Big number breakdown (plan / actual / progress / status)
- Recharts line graph of plan vs actual across all periods
- AI insight button (calls `/api/insights`)
- Journal section scoped to this metric
- Period-by-period breakdown table

### Journal (`/journal`)
- Capture entries with optional metric tagging + sentiment
- Filter by metric
- **Monthly AI summary generator** — pick a month, Claude reads all the metrics + journal entries for that period and writes a founder-ready review (saved to `MonthlySummary` table, cached after first generation)

### Milestones (`/milestones`)
- TTM revenue + external client % live calculated from actuals
- Three tranche cards with progress bars on (a) revenue vs target, (b) external % vs threshold
- Status pill: "Eligible now" / "On track" / "Behind pace"

---

## How the AI works

All AI calls go through `lib/ai.ts` using the official `@anthropic-ai/sdk` (model: `claude-opus-4-5` by default, configurable via `ANTHROPIC_MODEL`).

The **insights endpoint** sends Claude:
- The metric definition (name, unit, scoring type, owner)
- The full 12-month timeline (plan + actual for each period)
- The 5 most recent journal entries on that metric
- A system prompt that primes Claude as an agency CFO/strategist with full Pangera context (buyback structure, anchor vs external mix, etc.)

The **summary endpoint** sends Claude:
- All metrics with their plan/actual/status for the chosen month
- All journal entries dated within that month
- A system prompt that produces a structured markdown review with: headline, what worked, what slipped, decisions to make, 5-year plan impact

Both endpoints are designed to be specific and Pangera-grounded — no generic platitudes.

---

## Production deployment

For production, swap SQLite for Postgres:

1. Edit `prisma/schema.prisma`:
   ```
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```
2. Set `DATABASE_URL` to your Postgres connection string (Supabase, Neon, Vercel Postgres, etc.)
3. Re-run `prisma db push` and `npm run db:seed`
4. Deploy to Vercel — push to GitHub, import the repo, add `DATABASE_URL` and `ANTHROPIC_API_KEY` as env vars.

The app uses Next.js 15 App Router with `dynamic = "force-dynamic"` on dashboard routes (fresh data on every request).

---

## Extending it

Common asks you can hand to Claude Code:

- **Add multi-tenancy**: `> Add a workspace concept so we can track multiple agencies, not just Pangera.`
- **Add Slack notifications**: `> When a core metric drops below 75%, send a Slack message to a webhook URL stored in env vars.`
- **Add CSV import**: `> Build a CSV upload page that maps columns to metrics and bulk-inserts actuals.`
- **Add forecasting**: `> On the metric detail page, run a linear regression on the last 6 months of actuals and project the next 6 months. Show a dashed forecast line on the chart.`
- **Add client portals**: `> Add a read-only public view per client segment, share via a signed URL.`

---

## License & attribution

Built for Pangera. The visual design is original; do not reuse the seed data structure for client-facing products without rebuilding from your own metric model.
