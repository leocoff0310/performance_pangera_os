import { Shell } from "@/components/shell";
import { ActualsForm } from "@/components/actuals-form";
import { getOrg } from "@/lib/queries";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function ActualsPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; period?: string }>;
}) {
  const sp = await searchParams;
  const periodType = (sp.type as "MONTH" | "QUARTER" | "YEAR") || "MONTH";

  const org = await getOrg();

  const allPeriodsRaw = await db.period.findMany({
    where: { orgId: org.id, type: periodType },
    orderBy: { startDate: "desc" },
  });

  const allPeriodLabels = allPeriodsRaw.map(p => p.label);

  // Determine active period
  const now = new Date();
  const defaultPeriod =
    allPeriodsRaw.find(p => now >= p.startDate && now <= p.endDate) ??
    allPeriodsRaw[0];

  const periodLabel = sp.period ?? defaultPeriod?.label;
  const period = allPeriodsRaw.find(p => p.label === periodLabel) ?? defaultPeriod;

  if (!period) {
    return (
      <Shell activeRoute="actuals">
        <p className="text-muted text-sm">No periods found. Run the seed script first.</p>
      </Shell>
    );
  }

  const groups = await db.metricGroup.findMany({
    where: { orgId: org.id },
    orderBy: { displayOrder: "asc" },
    include: {
      metrics: {
        orderBy: { name: "asc" },
        include: {
          plans: { where: { periodId: period.id } },
          actuals: { where: { periodId: period.id } },
        },
      },
    },
  });

  const rows = groups.flatMap(g =>
    g.metrics.map(m => ({
      id: m.id,
      name: m.name,
      unit: m.unit,
      groupName: g.name,
      plan: m.plans[0]?.value ?? null,
      actual: m.actuals[0]?.value ?? null,
      note: m.actuals[0]?.note ?? null,
      periodId: period.id,
    }))
  );

  return (
    <Shell activeRoute="actuals">
      <div className="mb-5 md:mb-6">
        <h1 className="serif italic text-[26px] md:text-[34px]">Enter Actuals</h1>
        <p className="text-muted text-[12px] md:text-[13px] mt-1">
          Record the real numbers for each metric. Changes save per row.
        </p>
      </div>

      <ActualsForm
        rows={rows}
        periodType={periodType}
        periodLabel={period.label}
        allPeriods={allPeriodLabels}
      />
    </Shell>
  );
}
