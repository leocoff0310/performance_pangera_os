import { Shell } from "@/components/shell";
import { getOrg } from "@/lib/queries";
import { db } from "@/lib/db";
import { fmt, pct, status, statusLabel } from "@/lib/utils";
import { TableControls } from "@/components/table-controls";

export const dynamic = "force-dynamic";

export default async function TablePage({
  searchParams,
}: { searchParams: Promise<{ type?: string; year?: string; compareYear?: string }> }) {
  const sp = await searchParams;
  const periodType = (sp.type as "MONTH" | "QUARTER" | "YEAR") || "MONTH";
  const year = parseInt(sp.year || "2026", 10);
  const compareYear = sp.compareYear ? parseInt(sp.compareYear, 10) : null;

  const org = await getOrg();
  const groups = await db.metricGroup.findMany({
    where: { orgId: org.id },
    orderBy: { displayOrder: "asc" },
    include: {
      metrics: { include: { plans: true, actuals: true } },
    },
  });

  // Get all periods for the year
  const yearStart = new Date(year, 0, 1);
  const yearEnd = new Date(year, 11, 31);
  const periods = await db.period.findMany({
    where: { orgId: org.id, type: periodType, startDate: { gte: yearStart, lte: yearEnd } },
    orderBy: { startDate: "asc" },
  });

  // Compare-year periods
  const comparePeriods = compareYear
    ? await db.period.findMany({
        where: {
          orgId: org.id, type: periodType,
          startDate: { gte: new Date(compareYear, 0, 1), lte: new Date(compareYear, 11, 31) },
        },
        orderBy: { startDate: "asc" },
      })
    : [];

  return (
    <Shell activeRoute="table">
      <div className="mb-5 md:mb-6">
        <h1 className="serif italic text-[26px] md:text-[34px]">Performance Table</h1>
        <p className="text-muted text-[12px] md:text-[13px] mt-1">Plan vs actual across every metric, with optional year-over-year comparison.</p>
      </div>

      <TableControls
        currentType={periodType}
        currentYear={year}
        compareYear={compareYear}
      />

      <div className="card mt-4 overflow-x-auto">
        <table className="tbl">
          <thead>
            <tr>
              <th className="min-w-[200px] sticky left-0 bg-bg/95">Metric</th>
              <th>Owner</th>
              {periods.map(p => (
                <th key={p.id} className="text-center min-w-[100px]">
                  {p.label}
                  {compareYear && <div className="text-[10px] text-muted normal-case font-normal mt-0.5">vs {compareYear}</div>}
                </th>
              ))}
              <th className="text-right">{year} Total</th>
            </tr>
          </thead>
          <tbody>
            {groups.map(g => (
              <>
                <tr key={`g-${g.id}`}>
                  <td colSpan={periods.length + 3} className="bg-bg-2/60 font-medium text-[12px] uppercase tracking-wider text-ink-2 py-2">
                    {g.name}
                  </td>
                </tr>
                {g.metrics.map(m => {
                  const yearTotal = periods.reduce((sum, p) => {
                    const a = m.actuals.find(ac => ac.periodId === p.id);
                    return sum + (a?.value ?? 0);
                  }, 0);
                  const yearPlanTotal = periods.reduce((sum, p) => {
                    const pl = m.plans.find(pp => pp.periodId === p.id);
                    return sum + (pl?.value ?? 0);
                  }, 0);
                  const yearPct = yearPlanTotal > 0 ? yearTotal / yearPlanTotal : 0;

                  return (
                    <tr key={m.id}>
                      <td className="sticky left-0 bg-bg/95">
                        <a href={`/metric/${m.id}`} className="hover:underline">
                          {m.name}
                          {m.isCore && <span className="ml-1.5 text-[9px] uppercase tracking-wider text-sage-600">core</span>}
                        </a>
                      </td>
                      <td className="text-muted text-[11px]">{m.owner || "—"}</td>
                      {periods.map(p => {
                        const plan = m.plans.find(pl => pl.periodId === p.id)?.value;
                        const actual = m.actuals.find(a => a.periodId === p.id)?.value;
                        const comparePeriod = compareYear
                          ? comparePeriods.find(cp => cp.startDate.getMonth() === p.startDate.getMonth())
                          : null;
                        const compareActual = comparePeriod
                          ? m.actuals.find(a => a.periodId === comparePeriod.id)?.value
                          : null;

                        const cellPct = plan && actual !== undefined ? pct(actual, plan, m.scoringType, m.minValue) : null;
                        const st = cellPct !== null ? status(cellPct) : null;

                        return (
                          <td key={p.id} className="text-center">
                            {actual !== undefined ? (
                              <div>
                                <div className={`text-[12.5px] ${
                                  st === "ON_TRACK" ? "text-sage-800"
                                  : st === "NEAR" ? "text-amber-700"
                                  : st === "AT_RISK" || st === "HIGH_RISK" || st === "OFF_TRACK" ? "text-red-700"
                                  : "text-ink-2"
                                }`}>
                                  {fmt(actual, m.unit, { compact: true })}
                                </div>
                                {plan != null && (
                                  <div className="text-[10px] text-muted">
                                    / {fmt(plan, m.unit, { compact: true })}
                                  </div>
                                )}
                                {compareActual != null && (
                                  <div className={`text-[10px] mt-0.5 ${actual >= compareActual ? "text-sage-600" : "text-red-600"}`}>
                                    {actual >= compareActual ? "↑" : "↓"} {fmt(Math.abs(actual - compareActual), m.unit, { compact: true })}
                                  </div>
                                )}
                              </div>
                            ) : (
                              plan != null && <div className="text-[11px] text-muted">{fmt(plan, m.unit, { compact: true })}</div>
                            )}
                          </td>
                        );
                      })}
                      <td className="text-right">
                        <div className="text-[13px]">{fmt(yearTotal, m.unit, { compact: true })}</div>
                        <div className="text-[10px] text-muted">{(yearPct * 100).toFixed(0)}% of plan</div>
                      </td>
                    </tr>
                  );
                })}
              </>
            ))}
          </tbody>
        </table>
      </div>
    </Shell>
  );
}
