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

  // Pre-laid pod positions (relative to center container 640px tall)
  const positions = [
    { left: "50%", top: "120px", w: 320, h: 320, isCore: true },        // center
    { left: "40px", top: "60px", w: 130, h: 130 },                       // tl
    { left: "10px", top: "240px", w: 90, h: 90 },                        // ml
    { left: "80px", top: "380px", w: 110, h: 110 },                      // bl
    { left: "calc(100% - 130px)", top: "100px", w: 100, h: 100 },        // tr
    { left: "calc(100% - 120px)", top: "300px", w: 110, h: 110 },        // mr
    { left: "calc(100% - 200px)", top: "470px", w: 80, h: 80 },          // br
  ];

  const goMetric = (groupId: string) => {
    const p = new URLSearchParams(sp.toString());
    p.set("metric", groupId);
    router.push(`${path}?${p.toString()}`);
  };

  return (
    <div className="relative h-[640px]">
      {/* Add metric pill */}
      <button className="pill-dark absolute top-2 left-1/2 -translate-x-1/2 z-10">
        <span className="text-[14px] font-light">+</span> Add metric
      </button>

      {/* Core pod */}
      <div className="absolute rounded-full pod flex flex-col items-center justify-center"
        style={{ left: "50%", top: "120px", width: 320, height: 320, transform: "translateX(-50%)" }}>
        <div className="text-[13px] text-ink-2 opacity-70">{periodLabel}</div>
        <div className="serif italic text-[56px] mt-1">Live</div>
        <div className="text-[20px] text-ink-2/70 mt-1">{(centerProgress * 100).toFixed(1)}% MTD</div>
        <div className="absolute top-5 left-1/2 w-px h-7 bg-ink/30" />
      </div>

      {/* Satellite pods */}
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
  );
}
