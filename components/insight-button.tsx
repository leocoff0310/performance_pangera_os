"use client";
import { useState } from "react";

export function InsightButton({ metricId, periodLabel, periodType }: {
  metricId: string; periodLabel: string; periodType: string;
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [insight, setInsight] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function fetchInsight() {
    setLoading(true); setError(null); setOpen(true);
    try {
      const res = await fetch("/api/insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ metricId, periodLabel, periodType }),
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setInsight(data.insight);
    } catch (e: any) {
      setError(e.message);
    } finally { setLoading(false); }
  }

  return (
    <>
      <button onClick={fetchInsight} className="pill-light w-full justify-between flex">
        <span className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-sage-600 animate-pulse" />
          Why is this {periodLabel}?
        </span>
        <span className="text-[11px] opacity-60">AI insight</span>
      </button>

      {open && (
        <div className="mt-3 p-4 bg-white/60 rounded-xl border border-black/5 text-[12.5px] leading-relaxed text-ink-2">
          {loading && <div className="text-muted italic">Analyzing trends and context…</div>}
          {error && <div className="text-red-600">{error}</div>}
          {insight && <div className="whitespace-pre-wrap">{insight}</div>}
          <button onClick={() => setOpen(false)} className="mt-3 text-[11px] text-muted hover:text-ink-2">Close</button>
        </div>
      )}
    </>
  );
}
