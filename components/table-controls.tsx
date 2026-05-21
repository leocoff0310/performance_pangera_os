"use client";
import { useRouter, useSearchParams, usePathname } from "next/navigation";

export function TableControls({ currentType, currentYear, compareYear }: {
  currentType: string; currentYear: number; compareYear: number | null;
}) {
  const router = useRouter();
  const path = usePathname();
  const sp = useSearchParams();
  const setParam = (k: string, v: string | null) => {
    const p = new URLSearchParams(sp.toString());
    if (v === null) p.delete(k); else p.set(k, v);
    router.push(`${path}?${p.toString()}`);
  };

  return (
    <div className="flex items-center gap-4 flex-wrap">
      <div className="flex items-center bg-white/40 rounded-full p-1 border border-black/5">
        {(["MONTH", "QUARTER", "YEAR"] as const).map(t => (
          <button key={t} onClick={() => setParam("type", t)}
            className={`px-4 py-1.5 rounded-full text-[12px] ${
              currentType === t ? "bg-ink text-white" : "text-ink-2"
            }`}>
            {t === "MONTH" ? "Monthly" : t === "QUARTER" ? "Quarterly" : "Annual"}
          </button>
        ))}
      </div>

      <select value={currentYear} onChange={e => setParam("year", e.target.value)} className="pill-light bg-transparent outline-none">
        {[2026, 2027, 2028, 2029, 2030].map(y => <option key={y} value={y}>{y}</option>)}
      </select>

      <div className="flex items-center gap-2">
        <span className="text-[11px] uppercase tracking-wider text-muted">Compare with</span>
        <select value={compareYear || ""} onChange={e => setParam("compareYear", e.target.value || null)} className="pill-light bg-transparent outline-none">
          <option value="">None</option>
          {[2026, 2027, 2028, 2029, 2030].filter(y => y !== currentYear).map(y => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>
    </div>
  );
}
