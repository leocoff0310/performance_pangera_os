"use client";
import { useState } from "react";

export function JournalForMetric({ metricId, initialEntries, metricName }: {
  metricId: string; initialEntries: any[]; metricName: string;
}) {
  const [entries, setEntries] = useState(initialEntries);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [sentiment, setSentiment] = useState("neutral");
  const [saving, setSaving] = useState(false);

  async function save() {
    if (!title.trim() || !body.trim()) return;
    setSaving(true);
    const res = await fetch("/api/journal", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ metricId, title, body, sentiment }),
    });
    if (res.ok) {
      const e = await res.json();
      setEntries([e, ...entries]);
      setTitle(""); setBody(""); setSentiment("neutral");
    }
    setSaving(false);
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="label-cap">Journal</div>
          <div className="text-[13px] text-ink-2 mt-0.5">Capture context, decisions, and observations for {metricName}</div>
        </div>
      </div>

      <div className="flex flex-col gap-2 mb-5">
        <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Title (e.g. Q1 close — Ali brands fully ramped)"
          className="bg-white/60 border border-black/5 rounded-xl px-3 py-2.5 text-[13px] outline-none focus:border-sage-600" />
        <textarea value={body} onChange={e => setBody(e.target.value)} placeholder="What happened? Why? What's the next move?" rows={3}
          className="bg-white/60 border border-black/5 rounded-xl px-3 py-2.5 text-[13px] outline-none focus:border-sage-600 resize-none" />
        <div className="flex items-center gap-3">
          <select value={sentiment} onChange={e => setSentiment(e.target.value)} className="pill-light bg-transparent outline-none text-[12px]">
            <option value="positive">Positive</option>
            <option value="neutral">Neutral</option>
            <option value="negative">Negative</option>
          </select>
          <button onClick={save} disabled={saving} className="pill-dark ml-auto">
            {saving ? "Saving…" : "Save entry"}
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        {entries.length === 0 && <div className="text-muted text-[13px] italic">No entries yet.</div>}
        {entries.map(e => (
          <div key={e.id} className="bg-white/40 rounded-xl p-4 border border-black/5">
            <div className="flex items-center justify-between mb-1.5">
              <div className="text-[13px] font-medium">{e.title}</div>
              <div className="flex items-center gap-2">
                <span className={`pill-status ${
                  e.sentiment === "positive" ? "pill-status-ok"
                  : e.sentiment === "negative" ? "pill-status-risk" : "pill-status-warn"}`}>
                  {e.sentiment || "neutral"}
                </span>
                <span className="text-[11px] text-muted">{new Date(e.date).toLocaleDateString()}</span>
              </div>
            </div>
            <div className="text-[12.5px] text-ink-2 leading-relaxed">{e.body}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
