import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { complete } from "@/lib/ai";
import { fmt, pct } from "@/lib/utils";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "internal";
  const { allowed, retryAfterSecs } = rateLimit(`insights:${ip}`, 30, 3600);
  if (!allowed) {
    return NextResponse.json(
      { error: `Limite de chamadas atingido. Tenta em ${retryAfterSecs}s.` },
      { status: 429 }
    );
  }

  const { metricId, periodLabel, periodType } = await req.json();

  const metric = await db.metric.findUnique({
    where: { id: metricId },
    include: { group: true, org: true },
  });
  if (!metric) return NextResponse.json({ error: "Metric not found" }, { status: 404 });

  // Pull 12 most recent monthly periods for context
  const recentPeriods = await db.period.findMany({
    where: { orgId: metric.orgId, type: "MONTH" },
    orderBy: { startDate: "asc" },
  });
  const plans = await db.plan.findMany({ where: { metricId, periodId: { in: recentPeriods.map(p => p.id) } } });
  const actuals = await db.actual.findMany({ where: { metricId, periodId: { in: recentPeriods.map(p => p.id) } } });

  // Latest journal entries on this metric
  const journals = await db.journalEntry.findMany({
    where: { metricId },
    orderBy: { date: "desc" },
    take: 5,
  });

  // Build timeline string
  const timeline = recentPeriods
    .map(p => {
      const plan = plans.find(pl => pl.periodId === p.id)?.value;
      const actual = actuals.find(a => a.periodId === p.id)?.value;
      if (plan == null && actual == null) return null;
      return `${p.label}: plan=${plan != null ? fmt(plan, metric.unit, { compact: true }) : "—"}, actual=${actual != null ? fmt(actual, metric.unit, { compact: true }) : "—"}`;
    })
    .filter(Boolean)
    .join("\n");

  const journalContext = journals.length
    ? `\nRecent journal entries on this metric:\n${journals.map(j => `- [${j.date.toISOString().slice(0, 10)}] ${j.title}: ${j.body}`).join("\n")}`
    : "";

  const system = `You are an experienced agency CFO and brand strategist advising Pangera, a boutique brand studio in Dubai operating against a 5-year plan to scale from 1.98M AED (2026) to 13.14M AED revenue (2030).

Key context:
- Anchor clients: 3-4 Lakhraim brands (recurring retainers)
- Growth driver: external clients (4 → 20 over 5 years)
- Buyback tied to revenue + external % milestones (35% / 55% / 70%)
- Founders Vinicius (CEO/Brand) & Mecia (Chief of Staff/Sales)
- Year 1 EBITDA negative by design (-767K AED); profit from Y2 onward

Your job: explain why a metric is at its current level and give 3-4 specific, agency-grounded actions to address it. Be direct, use concrete numbers from the data, reference plan vs actual gaps, and connect to the 5-year milestones when relevant. No fluff, no generic advice.`;

  const user = `Metric: ${metric.name} (${metric.group?.name})
Unit: ${metric.unit}
Period type: ${periodType}
Current period: ${periodLabel}
Scoring: ${metric.scoringType}
Owner: ${metric.owner || "unowned"}

Timeline (most recent first):
${timeline}
${journalContext}

Analyze:
1. What's actually happening with this metric? (data trend, not platitudes)
2. Why is it at this level? Consider seasonality, capacity, pipeline, anchor vs external mix.
3. What 3-4 specific actions should the team take to move it? Be concrete.
4. How does this connect to the 5-year plan / buyback milestones?

Format: 4 short paragraphs, no bullet lists. Max 250 words.`;

  try {
    const insight = await complete(system, user, 1500);
    return NextResponse.json({ insight });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "AI call failed" }, { status: 500 });
  }
}
