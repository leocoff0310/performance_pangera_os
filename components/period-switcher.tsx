"use client";
import { useRouter, useSearchParams, usePathname } from "next/navigation";

export function PeriodSwitcher({ currentType, currentLabel, allPeriods }: {
  currentType: string; currentLabel: string; allPeriods: string[];
}) {
  const router = useRouter();
  const path = usePathname();
  const sp = useSearchParams();

  const setParam = (key: string, val: string) => {
    const p = new URLSearchParams(sp.toString());
    p.set(key, val);
    if (key === "type") p.delete("period");
    router.push(`${path}?${p.toString()}`);
  };

  return (
    <div className="flex items-center gap-2 md:gap-3">
      <div className="flex items-center bg-white/40 rounded-full p-1 border border-black/5">
        {(["MONTH", "QUARTER", "YEAR"] as const).map(t => (
          <button key={t}
            onClick={() => setParam("type", t)}
            className={`px-3 py-1 md:px-4 md:py-1.5 rounded-full text-[11px] md:text-[12px] transition-colors ${
              currentType === t ? "bg-ink text-white" : "text-ink-2 hover:bg-white/40 active:bg-white/60"
            }`}>
            <span className="md:hidden">{t === "MONTH" ? "Mo" : t === "QUARTER" ? "Qt" : "Yr"}</span>
            <span className="hidden md:inline">{t === "MONTH" ? "Monthly" : t === "QUARTER" ? "Quarterly" : "Annual"}</span>
          </button>
        ))}
      </div>

      <select
        value={currentLabel}
        onChange={e => setParam("period", e.target.value)}
        className="pill-light cursor-pointer outline-none bg-transparent text-[11px] md:text-[13px] px-3 py-1.5 md:px-3.5">
        {allPeriods.map(p => <option key={p} value={p}>{p}</option>)}
      </select>
    </div>
  );
}
