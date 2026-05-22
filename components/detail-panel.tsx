"use client";
import { fmt, pct, status, statusLabel } from "@/lib/utils";
import { useState } from "react";
import { InsightButton } from "./insight-button";
import Link from "next/link";

export function DetailPanel({ metric, plan, actual, status: ms, periodLabel, periodType }: {
  metric: any; plan: number; actual: number; status: any; periodLabel: string; periodType: string;
}) {
  if (!metric) return <div className="glass rounded-3xl p-5">Select a metric</div>;

  const p = pct(actual, plan, metric.scoringType, metric.minValue);
  const st = status(p);

  return (
    <div className="glass rounded-3xl p-5 md:p-6 text-sage-800">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[11px] uppercase tracking-wider opacity-70">Pod detail</span>
        <Link href={`/metric/${metric.id}`} className="text-[11px] uppercase tracking-wider opacity-70 hover:opacity-100 active:opacity-100">
          Open →
        </Link>
      </div>

      <div className="serif italic text-[18px] md:text-[20px] mb-1">{metric.name}</div>
      <div className="text-[11px] opacity-60 mb-4">
        {metric.group?.name || ""} · {metric.owner ? `Owner: ${metric.owner}` : "Unowned"}
      </div>

      {/* Stats — stack on mobile, row on desktop */}
      <div className="grid grid-cols-3 gap-2 md:flex md:gap-8 mt-3">
        <div>
          <div className="text-[10px] md:text-[11px] uppercase tracking-wider opacity-70 mb-1">Plan</div>
          <div className="num text-[22px] md:num-lg">{fmt(plan, metric.unit, { compact: true })}</div>
        </div>
        <div>
          <div className="text-[10px] md:text-[11px] uppercase tracking-wider opacity-70 mb-1">Actual</div>
          <div className="num text-[22px] md:num-lg">{fmt(actual, metric.unit, { compact: true })}</div>
        </div>
        <div>
          <div className="text-[10px] md:text-[11px] uppercase tracking-wider opacity-70 mb-1">Progress</div>
          <div className="num text-[22px] md:num-lg">
            {(p * 100).toFixed(0)}<span className="text-[12px] opacity-60">%</span>
          </div>
        </div>
      </div>

      {/* Mini chart */}
      <div className="mt-5 mb-4 h-[120px] md:h-[160px]">
        <svg width="100%" height="100%" viewBox="0 0 320 160" preserveAspectRatio="none">
          <line x1="0" y1="40" x2="320" y2="40" stroke="rgba(74,87,64,0.15)" strokeDasharray="2,3" />
          <line x1="0" y1="80" x2="320" y2="80" stroke="rgba(74,87,64,0.15)" strokeDasharray="2,3" />
          <line x1="0" y1="120" x2="320" y2="120" stroke="rgba(74,87,64,0.15)" strokeDasharray="2,3" />
          <path d="M 0 140 L 320 30" stroke="rgba(74,87,64,0.4)" strokeWidth="1" strokeDasharray="3,3" fill="none" />
          <path d="M 0 145 Q 80 135 140 100 T 320 50" stroke="#FAFAF7" strokeWidth="2" fill="none" />
          <circle cx="80" cy="138" r="3" fill="#FAFAF7" />
          <circle cx="160" cy="95" r="3" fill="#FAFAF7" />
          <circle cx="240" cy="65" r="3" fill="#FAFAF7" />
        </svg>
      </div>

      {/* Status pill */}
      <div className="flex items-center gap-2 mb-4">
        <span className={`pill-status ${
          st === "ON_TRACK" ? "pill-status-ok" : st === "NEAR" ? "pill-status-warn" : "pill-status-risk"
        }`}>{statusLabel[st]}</span>
        {ms?.comment && <span className="text-[11px] opacity-70 italic truncate">"{ms.comment}"</span>}
      </div>

      {/* AI insight */}
      <InsightButton metricId={metric.id} periodLabel={periodLabel} periodType={periodType} />

      {/* Quick log */}
      <Link href={`/journal?metric=${metric.id}`}
        className="flex items-center justify-between mt-3 pill-dark w-full">
        <span>Log journal entry</span>
        <span className="w-7 h-7 rounded-full bg-white flex items-center justify-center text-ink text-[14px]">+</span>
      </Link>
    </div>
  );
}
