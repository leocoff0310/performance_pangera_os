import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }

export function fmt(value: number, unit: string, opts: { compact?: boolean } = {}): string {
  if (unit === "%") return `${(value * 100).toFixed(1)}%`;
  if (unit === "AED" || unit === "$") {
    if (opts.compact && Math.abs(value) >= 1000) {
      if (Math.abs(value) >= 1_000_000) return `${unit} ${(value / 1_000_000).toFixed(2)}M`;
      return `${unit} ${(value / 1000).toFixed(1)}k`;
    }
    return `${unit} ${Math.round(value).toLocaleString()}`;
  }
  return `${Math.round(value).toLocaleString()} ${unit}`;
}

export function pct(actual: number, plan: number, scoring: string, minValue: number | null = null) {
  if (scoring === "LEVEL") {
    if (minValue !== null && plan !== minValue) {
      return Math.max(0, (actual - minValue) / (plan - minValue));
    }
    return plan === 0 ? 0 : actual / plan;
  }
  return plan === 0 ? 0 : actual / plan;
}

export function status(pctVal: number, thresholds = { green: 0.9, yellow: 0.75, red: 0 }): string {
  if (pctVal >= thresholds.green) return "ON_TRACK";
  if (pctVal >= thresholds.yellow) return "NEAR";
  if (pctVal >= 0.5) return "AT_RISK";
  if (pctVal >= thresholds.red) return "HIGH_RISK";
  return "OFF_TRACK";
}

export const statusLabel: Record<string, string> = {
  ON_TRACK: "On track", NEAR: "Near track", AT_RISK: "At risk",
  HIGH_RISK: "High risk", OFF_TRACK: "Off track",
};
export const statusColor: Record<string, string> = {
  ON_TRACK: "bg-sage-100 text-sage-800",
  NEAR: "bg-amber-50 text-amber-700",
  AT_RISK: "bg-amber-100 text-amber-800",
  HIGH_RISK: "bg-red-50 text-red-700",
  OFF_TRACK: "bg-red-100 text-red-800",
};
