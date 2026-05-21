"use client";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { fmt } from "@/lib/utils";

export function MetricChart({ timeline, unit }: { timeline: any[]; unit: string }) {
  const data = timeline
    .filter(t => t.plan != null || t.actual != null)
    .map(t => ({ label: t.period.label, plan: t.plan, actual: t.actual }));

  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 10, right: 20, left: 10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(26,26,26,0.08)" />
          <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#888780" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: "#888780" }} axisLine={false} tickLine={false}
            tickFormatter={v => fmt(v, unit, { compact: true })} />
          <Tooltip contentStyle={{ background: "white", border: "0.5px solid rgba(26,26,26,0.14)", borderRadius: 12, fontSize: 12 }}
            formatter={(v: any) => fmt(v, unit, { compact: true })} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Line type="monotone" dataKey="plan" stroke="#A8B89C" strokeWidth={2} strokeDasharray="4 4" dot={false} name="Plan" />
          <Line type="monotone" dataKey="actual" stroke="#4A5740" strokeWidth={2.5} dot={{ r: 3 }} name="Actual" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
