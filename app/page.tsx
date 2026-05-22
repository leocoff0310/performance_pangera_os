import { Shell } from "@/components/shell";
import { getDashboardData } from "@/lib/queries";
import { fmt, pct, status, statusLabel } from "@/lib/utils";
import { PeriodSwitcher } from "@/components/period-switcher";
import { PodCluster } from "@/components/pod-cluster";
import { DetailPanel } from "@/components/detail-panel";
import { TopStats } from "@/components/top-stats";

export const dynamic = "force-dynamic";

export default async function Dashboard({
  searchParams,
}: { searchParams: Promise<{ period?: string; type?: string; metric?: string }> }) {
  const sp = await searchParams;
  const periodType = (sp.type as "MONTH" | "QUARTER" | "YEAR") || "MONTH";
  const { org, period, allPeriods, groups } = await getDashboardData(periodType, sp.period);

  const allMetrics = groups.flatMap(g => g.metrics);
  const coreMetrics = allMetrics.filter(m => m.isCore);

  const progressFor = (m: typeof allMetrics[0]) => {
    const plan = m.plans[0]?.value ?? 0;
    const actual = m.actuals[0]?.value ?? 0;
    return pct(actual, plan, m.scoringType, m.minValue);
  };

  const overallProgress = coreMetrics.length
    ? coreMetrics.reduce((s, m) => s + progressFor(m), 0) / coreMetrics.length
    : 0;

  const podData = groups.map(g => {
    const metrics = g.metrics;
    const totalProgress = metrics.length
      ? metrics.reduce((s, m) => s + progressFor(m), 0) / metrics.length
      : 0;
    return {
      id: g.id, name: g.name, color: g.color, progress: totalProgress,
      metricCount: metrics.length,
      headMetric: metrics[0]
        ? { name: metrics[0].name, value: metrics[0].actuals[0]?.value ?? 0, unit: metrics[0].unit }
        : null,
    };
  });

  const selectedMetricId = sp.metric || coreMetrics[0]?.id;
  const selectedMetric = allMetrics.find(m => m.id === selectedMetricId) || allMetrics[0];

  return (
    <Shell activeRoute="dashboard">
      <TopStats metrics={coreMetrics} period={period} />

      {/* Period switcher + overall */}
      <div className="flex items-center justify-between mb-5 md:mb-6 gap-3">
        <PeriodSwitcher
          currentType={periodType}
          currentLabel={period.label}
          allPeriods={allPeriods.map(p => p.label)}
        />
        <div className="flex items-center gap-2">
          <div className="pill-light">
            <span className="text-muted text-[10px] md:text-[11px] uppercase tracking-wider hidden sm:inline">Overall</span>
            <span className="font-medium text-[13px]">{(overallProgress * 100).toFixed(0)}%</span>
            <span className={`pill-status hidden sm:inline ${
              overallProgress >= 0.9 ? "pill-status-ok"
              : overallProgress >= 0.75 ? "pill-status-warn"
              : "pill-status-risk"
            }`}>
              {statusLabel[status(overallProgress)]}
            </span>
          </div>
        </div>
      </div>

      {/* Main layout — stacked on mobile, 3-col on desktop */}
      <div className="grid grid-cols-1 md:grid-cols-[320px_1fr_400px] gap-5 md:gap-7 items-start">

        {/* Left: groups + owner — last on mobile, first on desktop */}
        <div className="order-3 md:order-1 flex flex-col gap-4">
          <div className="card">
            <div className="label-cap mb-3">Groups</div>
            <div className="flex flex-col">
              {groups.map((g, i) => {
                const groupProgress = g.metrics.length
                  ? g.metrics.reduce((s, m) => s + progressFor(m), 0) / g.metrics.length
                  : 0;
                return (
                  <div key={g.id} className={`flex items-center justify-between py-3 ${i > 0 ? "border-t border-black/5" : ""}`}>
                    <div className="flex items-center gap-2.5">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ background: g.color || "#A8B89C" }} />
                      <span className="text-[13px]">{g.name}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-1 bg-bg-2 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{
                          width: `${Math.min(100, groupProgress * 100)}%`,
                          background: groupProgress >= 0.9 ? "#7A8B6E" : groupProgress >= 0.75 ? "#BA7517" : "#A32D2D",
                        }} />
                      </div>
                      <span className="text-[11px] text-muted w-8 text-right">{(groupProgress * 100).toFixed(0)}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card">
            <div className="label-cap mb-2">Owner load</div>
            <div className="flex flex-col gap-2">
              {Array.from(new Set(allMetrics.map(m => m.owner).filter(Boolean))).map(owner => {
                const owned = allMetrics.filter(m => m.owner === owner);
                const ownerProgress = owned.reduce((s, m) => s + progressFor(m), 0) / owned.length;
                return (
                  <div key={owner} className="flex items-center justify-between text-[13px]">
                    <span>{owner}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-muted text-[11px]">{owned.length} metrics</span>
                      <span className={`pill-status ${
                        ownerProgress >= 0.9 ? "pill-status-ok"
                        : ownerProgress >= 0.75 ? "pill-status-warn"
                        : "pill-status-risk"}`}>
                        {(ownerProgress * 100).toFixed(0)}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Center: pod cluster — first on mobile */}
        <div className="order-1 md:order-2">
          <PodCluster
            centerProgress={overallProgress}
            pods={podData}
            periodLabel={period.label}
            selectedGroupId={selectedMetric?.groupId}
          />
        </div>

        {/* Right: detail panel — second on mobile */}
        <div className="order-2 md:order-3">
          <DetailPanel
            metric={selectedMetric}
            plan={selectedMetric?.plans[0]?.value ?? 0}
            actual={selectedMetric?.actuals[0]?.value ?? 0}
            status={selectedMetric?.statuses[0]}
            periodLabel={period.label}
            periodType={periodType}
          />
        </div>
      </div>
    </Shell>
  );
}
