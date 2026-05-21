import { Shell } from "@/components/shell";
import { getMetricTimeline } from "@/lib/queries";
import { fmt, pct, status, statusLabel } from "@/lib/utils";
import { MetricChart } from "@/components/metric-chart";
import { InsightButton } from "@/components/insight-button";
import { JournalForMetric } from "@/components/journal-for-metric";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function MetricPage({
  params, searchParams,
}: { params: Promise<{ id: string }>; searchParams: Promise<{ type?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  const periodType = (sp.type as "MONTH" | "QUARTER" | "YEAR") || "MONTH";

  const { metric, timeline } = await getMetricTimeline(id, periodType);
  const journals = await db.journalEntry.findMany({
    where: { metricId: id }, orderBy: { date: "desc" }, take: 10,
  });

  const totalPlan = timeline.reduce((s, t) => s + (t.plan ?? 0), 0);
  const totalActual = timeline.reduce((s, t) => s + (t.actual ?? 0), 0);
  const overall = pct(totalActual, totalPlan, metric.scoringType, metric.minValue);

  const now = new Date();
  const currentPeriod = timeline.find(t => now >= t.period.startDate && now <= t.period.endDate)
    ?? timeline.filter(t => t.actual != null).at(-1)
    ?? timeline.at(-1);
  const currentPeriodLabel = currentPeriod?.period.label ?? "";

  return (
    <Shell>
      <div className="mb-6">
        <div className="text-[11px] uppercase tracking-wider text-muted">{metric.group.name}</div>
        <h1 className="serif italic text-[40px] mt-1">{metric.name}</h1>
        <p className="text-muted text-[13px] mt-1">
          {metric.owner ? `Owner: ${metric.owner}` : "Unowned"} · {metric.unit} · {metric.scoringType === "TARGET" ? "Target-based" : "Level-based"} · {metric.aggregation}
        </p>
      </div>

      <div className="grid grid-cols-[1fr_400px] gap-7">
        <div>
          <div className="card mb-4">
            <div className="flex gap-8 mb-4">
              <div>
                <div className="label-cap">Plan ({periodType})</div>
                <div className="num num-lg">{fmt(totalPlan, metric.unit, { compact: true })}</div>
              </div>
              <div>
                <div className="label-cap">Actual</div>
                <div className="num num-lg">{fmt(totalActual, metric.unit, { compact: true })}</div>
              </div>
              <div>
                <div className="label-cap">Progress</div>
                <div className="num num-lg">{(overall * 100).toFixed(0)}<span className="text-[14px] text-muted">%</span></div>
              </div>
              <div>
                <div className="label-cap">Status</div>
                <div className="mt-2">
                  <span className={`pill-status ${
                    status(overall) === "ON_TRACK" ? "pill-status-ok"
                    : status(overall) === "NEAR" ? "pill-status-warn"
                    : "pill-status-risk"}`}>
                    {statusLabel[status(overall)]}
                  </span>
                </div>
              </div>
            </div>
            <MetricChart timeline={timeline} unit={metric.unit} />
          </div>

          <JournalForMetric metricId={metric.id} initialEntries={journals} metricName={metric.name} />
        </div>

        <div className="flex flex-col gap-4">
          <div className="glass rounded-3xl p-6 text-sage-800">
            <div className="text-[11px] uppercase tracking-wider opacity-70 mb-3">AI insight</div>
            <InsightButton metricId={metric.id} periodLabel={currentPeriodLabel} periodType={periodType} />
          </div>

          <div className="card">
            <div className="label-cap mb-3">Period-by-period</div>
            <table className="tbl">
              <thead><tr><th>Period</th><th className="text-right">Plan</th><th className="text-right">Actual</th><th className="text-right">%</th></tr></thead>
              <tbody>
                {timeline.filter(t => t.plan != null || t.actual != null).slice(0, 12).map(t => {
                  const p = t.plan && t.actual != null ? pct(t.actual, t.plan, metric.scoringType, metric.minValue) : null;
                  return (
                    <tr key={t.period.id}>
                      <td className="text-[12px]">{t.period.label}</td>
                      <td className="text-right text-[12px]">{t.plan != null ? fmt(t.plan, metric.unit, { compact: true }) : "—"}</td>
                      <td className="text-right text-[12px]">{t.actual != null ? fmt(t.actual, metric.unit, { compact: true }) : "—"}</td>
                      <td className="text-right text-[11px] text-muted">{p != null ? `${(p * 100).toFixed(0)}%` : "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Shell>
  );
}
