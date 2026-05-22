import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { complete } from "@/lib/ai";
import { fmt, pct, status, statusLabel } from "@/lib/utils";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "internal";
  const { allowed, retryAfterSecs } = rateLimit(`summary:${ip}`, 10, 3600);
  if (!allowed) {
    return NextResponse.json(
      { error: `Limite de chamadas atingido. Tenta em ${retryAfterSecs}s.` },
      { status: 429 }
    );
  }

  const { periodLabel } = await req.json();

  const org = await db.organization.findFirst();
  if (!org) return NextResponse.json({ error: "No org" }, { status: 400 });

  const period = await db.period.findFirst({
    where: { orgId: org.id, type: "MONTH", label: periodLabel },
  });
  if (!period) return NextResponse.json({ error: "Period not found" }, { status: 404 });

  // Check cache
  const existing = await db.monthlySummary.findUnique({
    where: { orgId_periodId: { orgId: org.id, periodId: period.id } },
  });
  const force = req.nextUrl.searchParams.get("force") === "1";
  if (existing && !force) {
    return NextResponse.json({ body: existing.body, cached: true, generatedAt: existing.generatedAt });
  }

  // Gather metrics with plans/actuals for that month
  const metrics = await db.metric.findMany({
    where: { orgId: org.id },
    include: {
      group: true,
      plans: { where: { periodId: period.id } },
      actuals: { where: { periodId: period.id } },
      statuses: { where: { periodId: period.id } },
    },
  });

  // Journal entries during that month
  const journals = await db.journalEntry.findMany({
    where: {
      orgId: org.id,
      date: { gte: period.startDate, lte: period.endDate },
    },
    orderBy: { date: "asc" },
    include: { metric: true },
  });

  // Build context table
  const metricLines = metrics.map(m => {
    const plan = m.plans[0]?.value ?? 0;
    const actual = m.actuals[0]?.value ?? 0;
    const p = pct(actual, plan, m.scoringType, m.minValue);
    return `- ${m.group.name} / ${m.name} (${m.owner || "?"}): plan ${fmt(plan, m.unit, { compact: true })}, actual ${fmt(actual, m.unit, { compact: true })} → ${(p * 100).toFixed(0)}% (${statusLabel[status(p)]})`;
  }).join("\n");

  const journalLines = journals.length
    ? journals.map(j => `- [${j.date.toISOString().slice(0, 10)}] ${j.title}${j.metric ? ` (${j.metric.name})` : ""}: ${j.body}`).join("\n")
    : "(no journal entries this month)";

  const system = `You are a sharp agency operator writing the monthly review for Pangera, a boutique brand studio in Dubai pursuing a 5-year plan: 1.98M AED (2026) → 13.14M AED (2030) revenue, with three buyback tranches tied to revenue + external client % milestones.

Write a monthly review that the founders (Vinicius + Mecia) and the funder (Ali Lakhraim) can use to make the next month's decisions. Direct, specific, no padding. Markdown formatted.`;

  const user = `Month: ${periodLabel}

Metric performance:
${metricLines}

Journal entries this month:
${journalLines}

Write the monthly review with this structure:

## ${periodLabel} — Review

**Headline** (1 sentence)

**What worked** (2-3 bullet points, each grounded in a specific metric)

**What slipped** (2-3 bullet points, naming the metric and the size of the gap)

**Key decisions to make next month** (3-4 concrete decisions, each tied to a metric or milestone)

**5-year plan impact** (1-2 sentences on whether this month moves us closer to or further from the next buyback tranche)

Be concise, specific, use the actual AED figures. Max 400 words.`;

  try {
    const body = await complete(system, user, 2500);
    const saved = await db.monthlySummary.upsert({
      where: { orgId_periodId: { orgId: org.id, periodId: period.id } },
      update: { body, generatedAt: new Date() },
      create: { orgId: org.id, periodId: period.id, body },
    });
    return NextResponse.json({ body: saved.body, cached: false, generatedAt: saved.generatedAt });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
