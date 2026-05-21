# Claude Code Context — Pangera OS

This is a Next.js 15 + Prisma + SQLite + Anthropic SDK app that tracks Pangera's 5-year business plan (2026–2030).

## Stack
- Next.js 15 (App Router), React 19 RC, TypeScript
- Prisma + SQLite (dev) / Postgres (prod-ready by swapping provider)
- Tailwind CSS with custom Pangera tokens (sage palette + Geist/Instrument Serif fonts)
- Recharts for time-series visualizations
- @anthropic-ai/sdk for AI insights (model: claude-opus-4-5)

## Data model (see `prisma/schema.prisma`)
- `Organization` → `MetricGroup` → `Metric` → `Plan` / `Actual` / `ManualStatus` (all keyed by `Period`)
- `Period` types: WEEK, MONTH, QUARTER, YEAR
- `JournalEntry` — optionally tagged to a metric
- `Milestone` — buyback tranches with revenue + external % thresholds
- `MonthlySummary` — cached AI-generated reviews

## Key files
- `prisma/seed.ts` — full 5-year plan from the actual Excel: revenue/payroll/opex/ebitda by year, distributed to months/quarters
- `lib/ai.ts` — Anthropic wrapper, single `complete()` function
- `lib/utils.ts` — `fmt`, `pct`, `status` helpers
- `lib/queries.ts` — `getOrg`, `getDashboardData`, `getMetricTimeline`
- `app/api/insights/route.ts` — per-metric AI explanation
- `app/api/summary/route.ts` — monthly AI summary

## Conventions
- All money in AED unless metric.unit says otherwise
- Period labels: "Jan 2026", "Q1 2026", "2026"
- Status enum (strings): ON_TRACK | NEAR | AT_RISK | HIGH_RISK | OFF_TRACK
- Scoring types: TARGET (higher is better) | LEVEL (closer to threshold is better; e.g., cost metrics)
- Aggregation: SUM | AVERAGE | LAST

## Visual identity
- Off-white background `#EFEEE8`, sage accents (`#C5D0B8` → `#4A5740`)
- Soft circular pods with radial gradients
- Glassmorphic right detail panel
- Dark pill buttons (`#1A1A1A`) for primary actions
- Instrument Serif italic for editorial moments, Geist for everything else

## Common tasks

### Add a new metric
1. Add to `METRICS` array in `prisma/seed.ts`
2. Re-run `npm run db:seed` (this wipes data — for production, write a migration script instead)

### Change AI behavior
Edit the `system` prompt in `app/api/insights/route.ts` or `app/api/summary/route.ts`.

### Add a new period type
The model already supports WEEK — just expose it in the period switcher components.

### Production migration
Swap `provider = "sqlite"` to `"postgresql"` in `schema.prisma`, set `DATABASE_URL` to a Postgres URL, run `prisma migrate dev --name init` then deploy.

## Running
- `npm run dev` — dev server
- `npm run setup` — install + generate + push + seed (one-shot)
- `npm run db:studio` — Prisma Studio at :5555
- `npm run db:seed` — re-seed (destructive)
