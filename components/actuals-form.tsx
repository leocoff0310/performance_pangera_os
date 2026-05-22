"use client";
import { useState, useTransition } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { fmt } from "@/lib/utils";

type MetricRow = {
  id: string;
  name: string;
  unit: string;
  groupName: string;
  plan: number | null;
  actual: number | null;
  note: string | null;
  periodId: string;
};

type RowState = {
  value: string;
  note: string;
  dirty: boolean;
  saving: boolean;
  saved: boolean;
};

export function ActualsForm({
  rows,
  periodType,
  periodLabel,
  allPeriods,
}: {
  rows: MetricRow[];
  periodType: string;
  periodLabel: string;
  allPeriods: string[];
}) {
  const router = useRouter();
  const path = usePathname();
  const sp = useSearchParams();
  const [, startTransition] = useTransition();

  const [state, setState] = useState<Record<string, RowState>>(() =>
    Object.fromEntries(
      rows.map(r => [
        r.id,
        {
          value: r.actual != null ? String(r.actual) : "",
          note: r.note ?? "",
          dirty: false,
          saving: false,
          saved: false,
        },
      ])
    )
  );

  const setParam = (key: string, val: string) => {
    const p = new URLSearchParams(sp.toString());
    p.set(key, val);
    if (key === "type") p.delete("period");
    startTransition(() => router.push(`${path}?${p.toString()}`));
  };

  const update = (id: string, field: "value" | "note", v: string) =>
    setState(s => ({ ...s, [id]: { ...s[id], [field]: v, dirty: true, saved: false } }));

  async function save(row: MetricRow) {
    const s = state[row.id];
    const num = parseFloat(s.value.replace(",", "."));
    if (isNaN(num)) return;

    setState(prev => ({ ...prev, [row.id]: { ...prev[row.id], saving: true } }));
    await fetch("/api/actuals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ metricId: row.id, periodId: row.periodId, value: num, note: s.note || null }),
    });
    setState(prev => ({ ...prev, [row.id]: { ...prev[row.id], saving: false, dirty: false, saved: true } }));
    setTimeout(() => setState(prev => ({ ...prev, [row.id]: { ...prev[row.id], saved: false } })), 2000);
  }

  async function saveAll() {
    const dirty = rows.filter(r => state[r.id].dirty && state[r.id].value !== "");
    await Promise.all(dirty.map(r => save(r)));
  }

  const dirtyCount = rows.filter(r => state[r.id]?.dirty && state[r.id].value !== "").length;

  // Group rows
  const grouped = rows.reduce<Record<string, MetricRow[]>>((acc, r) => {
    if (!acc[r.groupName]) acc[r.groupName] = [];
    acc[r.groupName].push(r);
    return acc;
  }, {});

  return (
    <div>
      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-white/40 rounded-full p-1 border border-black/5">
            {(["MONTH", "QUARTER", "YEAR"] as const).map(t => (
              <button key={t} onClick={() => setParam("type", t)}
                className={`px-3 py-1 md:px-4 md:py-1.5 rounded-full text-[11px] md:text-[12px] transition-colors ${
                  periodType === t ? "bg-ink text-white" : "text-ink-2"
                }`}>
                <span className="md:hidden">{t === "MONTH" ? "Mo" : t === "QUARTER" ? "Qt" : "Yr"}</span>
                <span className="hidden md:inline">{t === "MONTH" ? "Monthly" : t === "QUARTER" ? "Quarterly" : "Annual"}</span>
              </button>
            ))}
          </div>
          <select value={periodLabel} onChange={e => setParam("period", e.target.value)}
            className="pill-light bg-transparent outline-none text-[12px]">
            {allPeriods.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>

        {dirtyCount > 0 && (
          <button onClick={saveAll}
            className="pill-dark">
            Save all ({dirtyCount})
          </button>
        )}
      </div>

      {/* Table — desktop */}
      <div className="hidden md:block card overflow-x-auto p-0">
        <table className="tbl">
          <thead>
            <tr>
              <th className="pl-5">Metric</th>
              <th>Unit</th>
              <th className="text-right">Plan</th>
              <th className="text-right pr-2">Actual</th>
              <th>Note</th>
              <th className="w-16 pr-5"></th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(grouped).map(([group, groupRows]) => (
              <>
                <tr key={`g-${group}`}>
                  <td colSpan={6}
                    className="bg-bg-2/60 text-[11px] font-medium uppercase tracking-wider text-ink-2 py-2 pl-5">
                    {group}
                  </td>
                </tr>
                {groupRows.map(row => {
                  const s = state[row.id];
                  return (
                    <tr key={row.id} className={s.dirty ? "bg-amber-50/40" : s.saved ? "bg-sage-50/60" : ""}>
                      <td className="pl-5 font-medium text-[13px]">{row.name}</td>
                      <td className="text-muted text-[12px]">{row.unit}</td>
                      <td className="text-right text-muted text-[13px]">
                        {row.plan != null ? fmt(row.plan, row.unit, { compact: true }) : "—"}
                      </td>
                      <td className="text-right pr-2">
                        <input
                          type="text"
                          inputMode="decimal"
                          value={s.value}
                          onChange={e => update(row.id, "value", e.target.value)}
                          onKeyDown={e => e.key === "Enter" && save(row)}
                          placeholder="—"
                          className="w-24 text-right bg-white/70 border border-black/8 rounded-lg px-2 py-1.5 text-[13px] outline-none focus:border-sage-400 transition-colors"
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          value={s.note}
                          onChange={e => update(row.id, "note", e.target.value)}
                          onKeyDown={e => e.key === "Enter" && save(row)}
                          placeholder="Optional context…"
                          className="w-full bg-transparent text-[12px] text-ink-2 outline-none placeholder:text-muted/50"
                        />
                      </td>
                      <td className="pr-5">
                        {s.saving ? (
                          <span className="text-[11px] text-muted">Saving…</span>
                        ) : s.saved ? (
                          <span className="text-[11px] text-sage-600">✓ Saved</span>
                        ) : s.dirty && s.value !== "" ? (
                          <button onClick={() => save(row)}
                            className="text-[11px] bg-ink text-white px-3 py-1 rounded-full hover:opacity-80 transition-opacity">
                            Save
                          </button>
                        ) : null}
                      </td>
                    </tr>
                  );
                })}
              </>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile: cards */}
      <div className="md:hidden flex flex-col gap-4">
        {Object.entries(grouped).map(([group, groupRows]) => (
          <div key={group}>
            <div className="label-cap mb-2 px-1">{group}</div>
            <div className="flex flex-col gap-2">
              {groupRows.map(row => {
                const s = state[row.id];
                return (
                  <div key={row.id}
                    className={`card transition-colors ${s.dirty ? "bg-amber-50/60" : s.saved ? "bg-sage-50/80" : ""}`}>
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="text-[13px] font-medium">{row.name}</div>
                        <div className="text-[11px] text-muted mt-0.5">
                          {row.unit} · Plan: {row.plan != null ? fmt(row.plan, row.unit, { compact: true }) : "—"}
                        </div>
                      </div>
                      {s.saving ? (
                        <span className="text-[11px] text-muted">Saving…</span>
                      ) : s.saved ? (
                        <span className="text-[11px] text-sage-600">✓ Saved</span>
                      ) : null}
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={s.value}
                        onChange={e => update(row.id, "value", e.target.value)}
                        placeholder="Actual value"
                        className="flex-1 bg-white/70 border border-black/8 rounded-xl px-3 py-2.5 text-[13px] outline-none focus:border-sage-400"
                      />
                      {s.dirty && s.value !== "" && (
                        <button onClick={() => save(row)}
                          className="pill-dark px-4 py-2.5 text-[13px]">
                          Save
                        </button>
                      )}
                    </div>

                    <input
                      type="text"
                      value={s.note}
                      onChange={e => update(row.id, "note", e.target.value)}
                      placeholder="Optional note…"
                      className="mt-2 w-full bg-transparent text-[12px] text-ink-2 outline-none placeholder:text-muted/50 border-t border-black/5 pt-2"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
