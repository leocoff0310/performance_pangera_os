"use client";
import { useState } from "react";
import Link from "next/link";

export function JournalView({ initialEntries, metrics }: { initialEntries: any[]; metrics: any[] }) {
  const [entries, setEntries] = useState(initialEntries);
  const [filter, setFilter] = useState<string>("all");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [metricId, setMetricId] = useState("");
  const [sentiment, setSentiment] = useState("neutral");
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryPeriod, setSummaryPeriod] = useState("Apr 2026");
  const [showSummaryPanel, setShowSummaryPanel] = useState(false);

  async function save() {
    const res = await fetch("/api/journal", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, body, metricId: metricId || null, sentiment }),
    });
    if (res.ok) {
      const e = await res.json();
      setEntries([{ ...e, metric: metrics.find(m => m.id === metricId) || null }, ...entries]);
      setTitle(""); setBody(""); setMetricId(""); setSentiment("neutral");
    }
  }

  async function generateSummary() {
    setSummaryLoading(true); setSummaryOpen(true);
    const res = await fetch("/api/summary", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ periodLabel: summaryPeriod }),
    });
    const data = await res.json();
    setSummary(data.body || data.error);
    setSummaryLoading(false);
  }

  const filtered = filter === "all" ? entries : entries.filter(e => e.metricId === filter);

  const summaryPanel = (
    <div className="glass rounded-3xl p-5 md:p-6 text-sage-800">
      <div className="text-[11px] uppercase tracking-wider opacity-70 mb-3">Monthly AI summary</div>
      <p className="text-[12px] opacity-80 mb-4 leading-relaxed">
        Generate a Claude-written monthly review combining metric performance and journal entries. Use for founder sync, investor update, or Ali's monthly briefing.
      </p>
      <div className="flex items-center gap-2 mb-3">
        <select value={summaryPeriod} onChange={e => setSummaryPeriod(e.target.value)}
          className="pill-light bg-transparent outline-none text-[12px] flex-1">
          {["Jan 2026","Feb 2026","Mar 2026","Apr 2026","May 2026","Jun 2026",
            "Jul 2026","Aug 2026","Sep 2026","Oct 2026","Nov 2026","Dec 2026"].map(p => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
      </div>
      <button onClick={generateSummary} disabled={summaryLoading} className="pill-dark w-full justify-center">
        {summaryLoading ? "Generating…" : "Generate summary"}
      </button>

      {summaryOpen && summary && (
        <div className="mt-4 bg-white/70 rounded-2xl p-4 text-ink-2 text-[12.5px] whitespace-pre-wrap leading-relaxed max-h-[400px] overflow-y-auto">
          {summary}
        </div>
      )}
    </div>
  );

  return (
    <div>
      {/* Mobile: AI summary toggle button */}
      <div className="md:hidden mb-4">
        <button onClick={() => setShowSummaryPanel(v => !v)}
          className="pill-light w-full justify-between">
          <span className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-sage-600 animate-pulse" />
            Monthly AI Summary
          </span>
          <span className="text-[11px] opacity-60">{showSummaryPanel ? "Hide" : "Generate"}</span>
        </button>
        {showSummaryPanel && <div className="mt-3">{summaryPanel}</div>}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[1fr_360px] gap-5 md:gap-7 items-start">
        <div>
          {/* New entry */}
          <div className="card mb-4 md:mb-5">
            <div className="label-cap mb-3">New entry</div>
            <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Title"
              className="w-full bg-white/60 border border-black/5 rounded-xl px-3 py-3 md:py-2.5 text-[13px] outline-none mb-2 focus:border-sage-600" />
            <textarea value={body} onChange={e => setBody(e.target.value)}
              placeholder="What happened? What does it mean? What's next?" rows={4}
              className="w-full bg-white/60 border border-black/5 rounded-xl px-3 py-3 md:py-2.5 text-[13px] outline-none mb-3 resize-none focus:border-sage-600" />
            <div className="flex flex-wrap items-center gap-2">
              <select value={metricId} onChange={e => setMetricId(e.target.value)}
                className="pill-light bg-transparent outline-none text-[12px] flex-1 min-w-0">
                <option value="">No metric</option>
                {metrics.map(m => <option key={m.id} value={m.id}>{m.group.name} / {m.name}</option>)}
              </select>
              <select value={sentiment} onChange={e => setSentiment(e.target.value)}
                className="pill-light bg-transparent outline-none text-[12px]">
                <option value="positive">Positive</option>
                <option value="neutral">Neutral</option>
                <option value="negative">Negative</option>
              </select>
              <button onClick={save} className="pill-dark ml-auto">Save</button>
            </div>
          </div>

          {/* Filter */}
          <div className="flex items-center gap-2 mb-4">
            <span className="label-cap hidden sm:block">Filter</span>
            <select value={filter} onChange={e => setFilter(e.target.value)}
              className="pill-light bg-transparent outline-none text-[12px] flex-1 md:flex-none">
              <option value="all">All entries</option>
              {metrics.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </div>

          {/* Entries */}
          <div className="flex flex-col gap-3">
            {filtered.map(e => (
              <div key={e.id} className="bg-white/50 rounded-2xl p-4 md:p-5 border border-black/5">
                <div className="flex items-start justify-between mb-2 gap-2">
                  <div className="min-w-0">
                    <div className="text-[14px] font-medium">{e.title}</div>
                    {e.metric && (
                      <Link href={`/metric/${e.metric.id}`} className="text-[11px] text-sage-600 hover:underline">
                        {e.metric.group?.name} / {e.metric.name}
                      </Link>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <span className={`pill-status ${
                      e.sentiment === "positive" ? "pill-status-ok"
                      : e.sentiment === "negative" ? "pill-status-risk" : "pill-status-warn"}`}>
                      {e.sentiment}
                    </span>
                    <span className="text-[11px] text-muted hidden sm:block">
                      {new Date(e.date).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <div className="text-[13px] text-ink-2 leading-relaxed">{e.body}</div>
                <div className="text-[10px] text-muted mt-2 sm:hidden">
                  {new Date(e.date).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Desktop: sticky summary side */}
        <div className="hidden md:block sticky top-4">{summaryPanel}</div>
      </div>
    </div>
  );
}
