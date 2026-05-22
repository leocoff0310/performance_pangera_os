"use client";
import { useRouter, useSearchParams, usePathname } from "next/navigation";

type Pod = {
  id: string; name: string; color: string | null; progress: number; metricCount: number;
  headMetric: { name: string; value: number; unit: string } | null;
};

export function PodCluster({ centerProgress, pods, periodLabel, selectedGroupId }: {
  centerProgress: number; pods: Pod[]; periodLabel: string; selectedGroupId?: string;
}) {
  const router = useRouter();
  const path = usePathname();
  const sp = useSearchParams();

  const positions = [
    { left: "50%", top: "120px", w: 320, h: 320, isCore: true },
    { left: "40px", top: "60px", w: 130, h: 130 },
    { left: "10px", top: "240px", w: 90, h: 90 },
    { left: "80px", top: "380px", w: 110, h: 110 },
    { left: "calc(100% - 130px)", top: "100px", w: 100, h: 100 },
    { left: "calc(100% - 120px)", top: "300px", w: 110, h: 110 },
    { left: "calc(100% - 200px)", top: "470px", w: 80, h: 80 },
  ];

  const goMetric = (groupId: string) => {
    const p = new URLSearchParams(sp.toString());
    p.set("metric", groupId);
    router.push(`${path}?${p.toString()}`);
  };

  return (
    <>
      {/* Mobile: simple group card grid */}
      <div className="md:hidden">
        <div className="card mb-3 flex items-center justify-between">
          <div>
            <div className="label-cap mb-1">{periodLabel}</div>
            <div className="serif italic text-[36px] leading-none">
              {(centerProgress * 100).toFixed(1)}<span className="text-[16px] text-muted">%</span>
            </div>
            <div className="text-[11px] text-muted mt-0.5">overall progress</div>
          </div>
          <div className="w-16 h-16 rounded-full pod flex flex-col items-center justify-center">
            <span className="serif italic text-[13px] text-sage-800">Live</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {pods.slice(0, 6).map(pod => {
            const isSelected = selectedGroupId === pod.id;
            return (
              <button key={pod.id} onClick={() => goMetric(pod.id)}
                className={`card text-left transition-all active:scale-[0.98] ${isSelected ? "ring-2 ring-ink/20" : ""}`}>
                <div className="flex items-center gap-1.5 mb-2">
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: pod.color || "#A8B89C" }} />
                  <span className="text-[10px] text-muted uppercase tracking-wider truncate">{pod.name}</span>
                </div>
                <div className="text-[24px] num leading-none">
                  {(pod.progress * 100).toFixed(0)}<span className="text-[12px] text-muted">%</span>
                </div>
                <div className="mt-2 h-1.5 bg-bg-2 rounded-full overflow-hidden">
                  <div className="h-full rounded-full"
                    style={{
                      width: `${Math.min(100, pod.progress * 100)}%`,
                      background: pod.progress >= 0.9 ? "#7A8B6E" : pod.progress >= 0.75 ? "#BA7517" : "#A32D2D",
                    }} />
                </div>
                <div className="text-[10px] text-muted mt-1">{pod.metricCount} metrics</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Desktop: original pod cluster with absolute positioning */}
      <div className="hidden md:block relative h-[640px]">
        <button className="pill-dark absolute top-2 left-1/2 -translate-x-1/2 z-10">
          <span className="text-[14px] font-light">+</span> Add metric
        </button>

        <div className="absolute rounded-full pod flex flex-col items-center justify-center"
          style={{ left: "50%", top: "120px", width: 320, height: 320, transform: "translateX(-50%)" }}>
          <div className="text-[13px] text-ink-2 opacity-70">{periodLabel}</div>
          <div className="serif italic text-[56px] mt-1">Live</div>
          <div className="text-[20px] text-ink-2/70 mt-1">{(centerProgress * 100).toFixed(1)}% MTD</div>
          <div className="absolute top-5 left-1/2 w-px h-7 bg-ink/30" />
        </div>

        {pods.slice(0, 6).map((pod, i) => {
          const pos = positions[i + 1] || positions[positions.length - 1];
          const isSelected = selectedGroupId === pod.id;
          return (
            <button key={pod.id} onClick={() => goMetric(pod.id)}
              className={`absolute rounded-full pod flex flex-col items-center justify-center transition-all hover:scale-105 ${isSelected ? "ring-2 ring-ink/20" : ""}`}
              style={{
                left: pos.left, top: pos.top, width: pos.w, height: pos.h,
                background: pod.progress >= 0.75
                  ? `radial-gradient(circle at 35% 30%, #EAEEDE, ${pod.color || "#A8B89C"} 80%)`
                  : `radial-gradient(circle at 35% 30%, #FAFAF7, ${pod.progress >= 0.5 ? "#F0E6CC" : "#F5D6CB"} 80%)`,
              }}>
              <div className="absolute -top-1.5 -right-1.5 bg-white border border-black/5 px-2 py-0.5 rounded-full text-[10px]">
                {(pod.progress * 100).toFixed(0)}%
              </div>
              <div className="text-[10px] text-ink-2/70 leading-tight">{pod.name}</div>
              <div className="text-[12px] font-medium">{pod.metricCount}</div>
            </button>
          );
        })}
      </div>
    </>
  );
}
