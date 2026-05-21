import { db } from "./db";

export async function getOrg() {
  const org = await db.organization.findFirst();
  if (!org) throw new Error("No organization found. Run `npm run db:seed`.");
  return org;
}

export async function getDashboardData(periodType: "MONTH" | "QUARTER" | "YEAR", periodLabel?: string) {
  const org = await getOrg();

  // Determine which period
  const periods = await db.period.findMany({
    where: { orgId: org.id, type: periodType },
    orderBy: { startDate: "asc" },
  });
  const current = periodLabel
    ? periods.find(p => p.label === periodLabel)
    : periods.find(p => {
        const now = new Date();
        return now >= p.startDate && now <= p.endDate;
      }) || periods[0];

  if (!current) throw new Error("No period found");

  const groups = await db.metricGroup.findMany({
    where: { orgId: org.id },
    orderBy: { displayOrder: "asc" },
    include: {
      metrics: {
        include: {
          plans: { where: { periodId: current.id } },
          actuals: { where: { periodId: current.id } },
          statuses: { where: { periodId: current.id } },
        },
      },
    },
  });

  return { org, period: current, allPeriods: periods, groups };
}

export async function getMetricTimeline(metricId: string, periodType: "MONTH" | "QUARTER" | "YEAR") {
  const metric = await db.metric.findUnique({
    where: { id: metricId },
    include: { group: true },
  });
  if (!metric) throw new Error("Metric not found");

  const periods = await db.period.findMany({
    where: { orgId: metric.orgId, type: periodType },
    orderBy: { startDate: "asc" },
  });

  const plans = await db.plan.findMany({
    where: { metricId, periodId: { in: periods.map(p => p.id) } },
  });
  const actuals = await db.actual.findMany({
    where: { metricId, periodId: { in: periods.map(p => p.id) } },
  });

  const timeline = periods.map(p => ({
    period: p,
    plan: plans.find(pl => pl.periodId === p.id)?.value ?? null,
    actual: actuals.find(a => a.periodId === p.id)?.value ?? null,
  }));

  return { metric, timeline };
}
