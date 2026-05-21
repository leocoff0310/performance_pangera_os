import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();

// Pangera 5-Year Plan 2026-2030 (AED) — sourced from PANGERA_5YearPlan_2026_05_v5.xlsx
const PLAN = {
  revenue: { 2026: 1980000, 2027: 3876000, 2028: 7044000, 2029: 10048000, 2030: 13140000 },
  aliBrandsRevenue: { 2026: 1080000, 2027: 1260000, 2028: 1920000, 2029: 2160000, 2030: 2400000 },
  externalRevenue: { 2026: 600000, 2027: 2016000, 2028: 4224000, 2029: 6688000, 2030: 9240000 },
  projectRevenue: { 2026: 300000, 2027: 600000, 2028: 900000, 2029: 1200000, 2030: 1500000 },
  externalClients: { 2026: 4, 2027: 8, 2028: 12, 2029: 16, 2030: 20 },
  externalPct: { 2026: 0.45, 2027: 0.67, 2028: 0.73, 2029: 0.79, 2030: 0.82 },
  avgRetainerExternal: { 2026: 25000, 2027: 28000, 2028: 32000, 2029: 38000, 2030: 42000 },
  totalOpex: { 2026: 2746943.2, 2027: 3535329.96, 2028: 4513785.66, 2029: 5596059.99, 2030: 6672498.94 },
  payroll: { 2026: 1911943.2, 2027: 2364229.96, 2028: 2851030.66, 2029: 3504066.99, 2030: 4162655.94 },
  ebitda: { 2026: -766943.2, 2027: 340670.04, 2028: 2530214.34, 2029: 4451940.01, 2030: 6467501.06 },
  headcount: { 2026: 6, 2027: 8, 2028: 10, 2029: 12, 2030: 14 },
};

const GROUPS = [
  { name: "Topline", pillar: "MEASUREMENT", order: 0, color: "#7A8B6E" },
  { name: "Anchor Clients", pillar: "OPERATIONS", order: 1, color: "#A8B89C" },
  { name: "External Clients", pillar: "PERFORMANCE", order: 2, color: "#C5D0B8" },
  { name: "Projects & New Services", pillar: "CREATIVE", order: 3, color: "#D6DEC2" },
  { name: "Team & Capacity", pillar: "OPERATIONS", order: 4, color: "#888780" },
  { name: "Profitability", pillar: "MEASUREMENT", order: 5, color: "#4A5740" },
];

const METRICS = [
  // Topline
  { group: "Topline", name: "Total Revenue", unit: "AED", aggregation: "SUM", scoringType: "TARGET", chartType: "COLUMN", isCore: true, owner: "Vinicius",
    annualPlan: PLAN.revenue },
  { group: "Topline", name: "External Revenue %", unit: "%", aggregation: "AVERAGE", scoringType: "LEVEL", chartType: "LINE", isCore: true, owner: "Vinicius",
    annualPlan: PLAN.externalPct, minValue: 0 },
  { group: "Topline", name: "Gross Margin", unit: "%", aggregation: "AVERAGE", scoringType: "LEVEL", chartType: "LINE", owner: "Mecia",
    annualPlan: { 2026: 0.92, 2027: 0.92, 2028: 0.92, 2029: 0.92, 2030: 0.92 }, minValue: 0.75 },

  // Anchor (Lakhraim)
  { group: "Anchor Clients", name: "Ali Brands Revenue", unit: "AED", aggregation: "SUM", scoringType: "TARGET", chartType: "COLUMN", owner: "Vinicius",
    annualPlan: PLAN.aliBrandsRevenue },
  { group: "Anchor Clients", name: "Brands Serviced", unit: "count", aggregation: "LAST", scoringType: "TARGET", chartType: "LINE", owner: "Mecia",
    annualPlan: { 2026: 3, 2027: 3, 2028: 4, 2029: 4, 2030: 4 } },
  { group: "Anchor Clients", name: "Avg Retainer (Anchor)", unit: "AED", aggregation: "AVERAGE", scoringType: "TARGET", chartType: "LINE", owner: "Vinicius",
    annualPlan: { 2026: 30000, 2027: 35000, 2028: 40000, 2029: 45000, 2030: 50000 } },

  // External
  { group: "External Clients", name: "External Revenue", unit: "AED", aggregation: "SUM", scoringType: "TARGET", chartType: "COLUMN", isCore: true, owner: "Mecia",
    annualPlan: PLAN.externalRevenue },
  { group: "External Clients", name: "Active External Clients", unit: "count", aggregation: "LAST", scoringType: "TARGET", chartType: "LINE", owner: "Mecia",
    annualPlan: PLAN.externalClients },
  { group: "External Clients", name: "Avg Retainer (External)", unit: "AED", aggregation: "AVERAGE", scoringType: "TARGET", chartType: "LINE", owner: "Mecia",
    annualPlan: PLAN.avgRetainerExternal },
  { group: "External Clients", name: "Sales Meetings Held", unit: "count", aggregation: "SUM", scoringType: "TARGET", chartType: "COLUMN", owner: "Mecia",
    annualPlan: { 2026: 110, 2027: 180, 2028: 240, 2029: 280, 2030: 320 } },

  // Projects
  { group: "Projects & New Services", name: "Project & Performance Revenue", unit: "AED", aggregation: "SUM", scoringType: "TARGET", chartType: "COLUMN", owner: "Vinicius",
    annualPlan: PLAN.projectRevenue },

  // Team
  { group: "Team & Capacity", name: "Headcount (year-end)", unit: "count", aggregation: "LAST", scoringType: "TARGET", chartType: "LINE", owner: "Mai",
    annualPlan: PLAN.headcount },
  { group: "Team & Capacity", name: "Project Utilization", unit: "%", aggregation: "AVERAGE", scoringType: "LEVEL", chartType: "LINE", isCore: true, owner: "Mecia",
    annualPlan: { 2026: 0.85, 2027: 0.85, 2028: 0.85, 2029: 0.85, 2030: 0.85 }, minValue: 0.5 },

  // Profitability
  { group: "Profitability", name: "EBITDA", unit: "AED", aggregation: "SUM", scoringType: "TARGET", chartType: "COLUMN", isCore: true, owner: "Vinicius",
    annualPlan: PLAN.ebitda },
  { group: "Profitability", name: "Total OpEx", unit: "AED", aggregation: "SUM", scoringType: "LEVEL", chartType: "COLUMN", owner: "Mai",
    annualPlan: PLAN.totalOpex, minValue: 0 },
  { group: "Profitability", name: "Payroll & Contractors", unit: "AED", aggregation: "SUM", scoringType: "LEVEL", chartType: "COLUMN", owner: "Mai",
    annualPlan: PLAN.payroll, minValue: 0 },
];

const MILESTONES = [
  { name: "Tranche 1 (Buyback)", description: "12.5% equity each to Vinicius & Mecia",
    triggerMonth: 18, revenueTarget: 3000000, externalPct: 0.35, buybackValue: 900000 },
  { name: "Tranche 2 (Buyback)", description: "12.5% equity each — co-founders to 25%",
    triggerMonth: 36, revenueTarget: 6000000, externalPct: 0.55, buybackValue: 1500000 },
  { name: "Tranche 3 (Buyback)", description: "12.5% equity each — co-founders to 37.5%",
    triggerMonth: 54, revenueTarget: 9000000, externalPct: 0.70, buybackValue: 2100000 },
];

function monthLabel(d: Date) {
  return d.toLocaleString("en-US", { month: "short", year: "numeric" });
}
function qLabel(d: Date) {
  return `Q${Math.floor(d.getMonth() / 3) + 1} ${d.getFullYear()}`;
}

async function main() {
  console.log("→ Wiping existing data…");
  await db.monthlySummary.deleteMany();
  await db.journalEntry.deleteMany();
  await db.manualStatus.deleteMany();
  await db.actual.deleteMany();
  await db.plan.deleteMany();
  await db.metric.deleteMany();
  await db.metricGroup.deleteMany();
  await db.period.deleteMany();
  await db.milestone.deleteMany();
  await db.organization.deleteMany();

  console.log("→ Creating org…");
  const org = await db.organization.create({
    data: { name: "Pangera", slug: "pangera", currency: "AED", timezone: "Asia/Dubai" },
  });

  console.log("→ Creating periods (5 years monthly + annual + quarterly)…");
  const periodMap: Record<string, string> = {};
  for (let y = 2026; y <= 2030; y++) {
    // Year
    const yp = await db.period.create({
      data: {
        orgId: org.id, type: "YEAR",
        startDate: new Date(y, 0, 1), endDate: new Date(y, 11, 31),
        label: `${y}`,
      },
    });
    periodMap[`Y${y}`] = yp.id;

    // Quarters
    for (let q = 0; q < 4; q++) {
      const qp = await db.period.create({
        data: {
          orgId: org.id, type: "QUARTER",
          startDate: new Date(y, q * 3, 1), endDate: new Date(y, q * 3 + 3, 0),
          label: qLabel(new Date(y, q * 3, 1)),
        },
      });
      periodMap[`Q${y}-${q + 1}`] = qp.id;
    }

    // Months
    for (let m = 0; m < 12; m++) {
      const mp = await db.period.create({
        data: {
          orgId: org.id, type: "MONTH",
          startDate: new Date(y, m, 1), endDate: new Date(y, m + 1, 0),
          label: monthLabel(new Date(y, m, 1)),
        },
      });
      periodMap[`M${y}-${m + 1}`] = mp.id;
    }
  }

  console.log("→ Creating groups…");
  const groupMap: Record<string, string> = {};
  for (const g of GROUPS) {
    const gr = await db.metricGroup.create({
      data: { orgId: org.id, name: g.name, pillar: g.pillar, displayOrder: g.order, color: g.color },
    });
    groupMap[g.name] = gr.id;
  }

  console.log("→ Creating metrics with annual + monthly plans…");
  for (const m of METRICS) {
    const metric = await db.metric.create({
      data: {
        orgId: org.id, groupId: groupMap[m.group], name: m.name,
        owner: m.owner ?? null, unit: m.unit, aggregation: m.aggregation,
        scoringType: m.scoringType, chartType: m.chartType, isCore: m.isCore ?? false,
        minValue: m.minValue ?? null,
      },
    });

    // Annual plans
    for (const [year, value] of Object.entries(m.annualPlan)) {
      const yPid = periodMap[`Y${year}`];
      await db.plan.create({ data: { metricId: metric.id, periodId: yPid, value: value as number } });

      // Distribute to months (linear ramp for cumulative, flat for level)
      const annualVal = value as number;
      const monthlyVal = m.scoringType === "LEVEL" ? annualVal : annualVal / 12;

      for (let mo = 1; mo <= 12; mo++) {
        const mPid = periodMap[`M${year}-${mo}`];
        // For SUM metrics, slight ramp: months later in year have higher targets
        let v = monthlyVal;
        if (m.scoringType === "TARGET" && m.aggregation === "SUM") {
          const rampFactor = 0.7 + (0.6 * (mo - 1)) / 11; // 0.7 → 1.3
          v = monthlyVal * rampFactor;
        }
        await db.plan.create({ data: { metricId: metric.id, periodId: mPid, value: v } });
      }

      // Quarterly plans (sum of 3 months for SUM, avg for LEVEL)
      for (let q = 1; q <= 4; q++) {
        const qPid = periodMap[`Q${year}-${q}`];
        let qv = m.scoringType === "LEVEL" ? annualVal : annualVal / 4;
        if (m.scoringType === "TARGET" && m.aggregation === "SUM") {
          const factors = [0.75, 0.9, 1.1, 1.25];
          qv = (annualVal / 4) * factors[q - 1];
        }
        await db.plan.create({ data: { metricId: metric.id, periodId: qPid, value: qv } });
      }
    }
  }

  console.log("→ Seeding sample actuals for early 2026 (so the dashboard has data)…");
  // Provide realistic Q1-Q2 2026 actuals matching the trajectory in the spreadsheet
  const sampleActuals: Record<string, Record<string, number>> = {
    "Total Revenue": { "M2026-1": 30100, "M2026-2": 62800, "M2026-3": 58500, "M2026-4": 151400 },
    "External Revenue %": { "M2026-1": 0.42, "M2026-2": 0.46, "M2026-3": 0.48, "M2026-4": 0.45 },
    "Ali Brands Revenue": { "M2026-1": 90000, "M2026-2": 90000, "M2026-3": 90000, "M2026-4": 90000 },
    "External Revenue": { "M2026-1": 12000, "M2026-2": 38000, "M2026-3": 32000, "M2026-4": 45000 },
    "Active External Clients": { "M2026-1": 1, "M2026-2": 2, "M2026-3": 2, "M2026-4": 3 },
    "Sales Meetings Held": { "M2026-1": 7, "M2026-2": 12, "M2026-3": 8, "M2026-4": 4 },
    "Project & Performance Revenue": { "M2026-1": 0, "M2026-2": 15000, "M2026-3": 25000, "M2026-4": 12000 },
    "Project Utilization": { "M2026-1": 0.80, "M2026-2": 0.76, "M2026-3": 0.61, "M2026-4": 0.72 },
    "Headcount (year-end)": { "M2026-1": 4, "M2026-2": 5, "M2026-3": 5, "M2026-4": 6 },
    "Total OpEx": { "M2026-1": 195000, "M2026-2": 210000, "M2026-3": 220000, "M2026-4": 225000 },
    "EBITDA": { "M2026-1": -165000, "M2026-2": -147000, "M2026-3": -162000, "M2026-4": -74000 },
  };

  const allMetrics = await db.metric.findMany();
  for (const m of allMetrics) {
    const data = sampleActuals[m.name];
    if (!data) continue;
    for (const [key, value] of Object.entries(data)) {
      const pid = periodMap[key];
      if (!pid) continue;
      await db.actual.create({ data: { metricId: m.id, periodId: pid, value } });
    }
  }

  console.log("→ Creating buyback milestones…");
  for (const ms of MILESTONES) {
    await db.milestone.create({ data: { orgId: org.id, ...ms } });
  }

  console.log("→ Adding seed journal entries…");
  const revMetric = await db.metric.findFirst({ where: { name: "Total Revenue" } });
  const utilMetric = await db.metric.findFirst({ where: { name: "Project Utilization" } });
  await db.journalEntry.create({
    data: {
      orgId: org.id, metricId: revMetric?.id, title: "Q1 close — Ali brands fully ramped",
      body: "Three Lakhraim brands now invoicing at 30K AED/mo. External pipeline thin — need to accelerate hiring of Marketing Manager.",
      tags: "revenue,q1,anchor", sentiment: "neutral",
    },
  });
  await db.journalEntry.create({
    data: {
      orgId: org.id, metricId: utilMetric?.id, title: "Utilization dip in March",
      body: "Production capacity stretched between Lakhraim launches and new external project. Senior Designer working overtime; need to bring Junior Designer onboard sooner than planned.",
      tags: "delivery,team,risk", sentiment: "negative",
    },
  });

  console.log("✓ Seed complete.");
  console.log(`  Org: ${org.name} (${org.slug})`);
  console.log(`  Groups: ${GROUPS.length}, Metrics: ${METRICS.length}, Milestones: ${MILESTONES.length}`);
}

main().catch(e => { console.error(e); process.exit(1); }).finally(() => db.$disconnect());
