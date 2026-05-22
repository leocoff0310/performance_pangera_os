import { Shell } from "@/components/shell";
import { db } from "@/lib/db";
import { getOrg } from "@/lib/queries";
import { fmt } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function MilestonesPage() {
  const org = await getOrg();
  const milestones = await db.milestone.findMany({
    where: { orgId: org.id }, orderBy: { triggerMonth: "asc" },
  });

  const revenueMetric = await db.metric.findFirst({ where: { orgId: org.id, name: "Total Revenue" }, include: { actuals: { include: { period: true } } } });
  const extPctMetric = await db.metric.findFirst({ where: { orgId: org.id, name: "External Revenue %" }, include: { actuals: { include: { period: true } } } });

  const monthlyRev = (revenueMetric?.actuals || [])
    .filter(a => a.period.type === "MONTH")
    .sort((a, b) => b.period.startDate.getTime() - a.period.startDate.getTime())
    .slice(0, 12);
  const ttmRevenue = monthlyRev.reduce((s, a) => s + a.value, 0);

  const latestExtPct = (extPctMetric?.actuals || [])
    .filter(a => a.period.type === "MONTH")
    .sort((a, b) => b.period.startDate.getTime() - a.period.startDate.getTime())[0]?.value ?? 0;

  const planStart = new Date(2026, 0, 1);
  const monthsSinceStart = Math.floor(
    (Date.now() - planStart.getTime()) / (1000 * 60 * 60 * 24 * 30.4375)
  );

  return (
    <Shell activeRoute="milestones">
      <div className="mb-5 md:mb-6">
        <h1 className="serif italic text-[26px] md:text-[34px]">Buyback Milestones</h1>
        <p className="text-muted text-[12px] md:text-[13px] mt-1">
          Three tranches of 25% equity, tied to annual revenue + external client mix. Total buyback: 4.5M AED over 54 months.
        </p>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-3 gap-3 md:gap-5 mb-6 md:mb-7">
        <div className="card p-4 md:p-5">
          <div className="label-cap">TTM Revenue</div>
          <div className="num text-[20px] md:num-lg mt-1">{fmt(ttmRevenue, "AED", { compact: true })}</div>
        </div>
        <div className="card p-4 md:p-5">
          <div className="label-cap">External %</div>
          <div className="num text-[20px] md:num-lg mt-1">{(latestExtPct * 100).toFixed(1)}%</div>
        </div>
        <div className="card p-4 md:p-5">
          <div className="label-cap">Months in</div>
          <div className="num text-[20px] md:num-lg mt-1">
            {monthsSinceStart} <span className="text-[12px] text-muted">/ 54</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4 md:gap-5">
        {milestones.map((ms, idx) => {
          const revProgress = ttmRevenue / ms.revenueTarget;
          const extProgress = latestExtPct / ms.externalPct;
          const monthProgress = monthsSinceStart / ms.triggerMonth;
          const eligible = revProgress >= 1 && extProgress >= 1;
          const onTrack = revProgress >= monthProgress && extProgress >= monthProgress;

          return (
            <div key={ms.id} className={`card ${eligible ? "ring-2 ring-sage-400" : ""}`}>
              {/* Header */}
              <div className="flex items-start justify-between mb-4 gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <div className="serif italic text-[20px] md:text-[24px]">Tranche {idx + 1}</div>
                    <span className={`pill-status ${
                      eligible ? "pill-status-ok" : onTrack ? "pill-status-warn" : "pill-status-risk"
                    }`}>
                      {eligible ? "Eligible now" : onTrack ? "On track" : "Behind pace"}
                    </span>
                  </div>
                  <div className="text-[12px] md:text-[13px] text-ink-2 mt-1">{ms.description}</div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="label-cap">Month</div>
                  <div className="text-[22px] md:text-[28px] num">M{ms.triggerMonth}</div>
                </div>
              </div>

              {/* Progress bars — stacked on mobile */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <div className="flex justify-between text-[11px] mb-1.5">
                    <span className="text-muted uppercase tracking-wider">Revenue (TTM)</span>
                    <span className={revProgress >= 1 ? "text-sage-600 font-medium" : "text-muted"}>
                      {(revProgress * 100).toFixed(0)}%
                    </span>
                  </div>
                  <div className="h-2 bg-bg-2 rounded-full overflow-hidden">
                    <div className="h-full rounded-full"
                      style={{ width: `${Math.min(100, revProgress * 100)}%`, background: revProgress >= 1 ? "#7A8B6E" : "#A8B89C" }} />
                  </div>
                  <div className="text-[11px] text-muted mt-1">
                    {fmt(ttmRevenue, "AED", { compact: true })} / {fmt(ms.revenueTarget, "AED", { compact: true })}
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] mb-1.5">
                    <span className="text-muted uppercase tracking-wider">External %</span>
                    <span className={extProgress >= 1 ? "text-sage-600 font-medium" : "text-muted"}>
                      {(extProgress * 100).toFixed(0)}%
                    </span>
                  </div>
                  <div className="h-2 bg-bg-2 rounded-full overflow-hidden">
                    <div className="h-full rounded-full"
                      style={{ width: `${Math.min(100, extProgress * 100)}%`, background: extProgress >= 1 ? "#7A8B6E" : "#A8B89C" }} />
                  </div>
                  <div className="text-[11px] text-muted mt-1">
                    {(latestExtPct * 100).toFixed(1)}% / {(ms.externalPct * 100).toFixed(0)}%
                  </div>
                </div>

                <div>
                  <div className="text-[11px] text-muted uppercase tracking-wider mb-1.5">Buyback value</div>
                  <div className="num text-[18px] md:text-[20px]">{fmt(ms.buybackValue, "AED", { compact: true })}</div>
                  <div className="text-[11px] text-muted mt-1">12.5% equity each (V + M)</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Shell>
  );
}
