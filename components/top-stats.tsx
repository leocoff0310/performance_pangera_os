import { fmt } from "@/lib/utils";

export function TopStats({ metrics, period }: { metrics: any[]; period: any }) {
  return (
    <div className="flex items-end gap-14 mb-7">
      {metrics.slice(0, 4).map(m => {
        const plan = m.plans[0]?.value ?? 0;
        const actual = m.actuals[0]?.value ?? 0;
        return (
          <div key={m.id} className="flex flex-col gap-0.5">
            <div className="label-cap">{m.name}</div>
            <div className="flex items-baseline gap-1.5">
              <span className="num num-md">
                {fmt(actual, m.unit, { compact: true })}
              </span>
              <span className="text-[12px] text-muted">/ {fmt(plan, m.unit, { compact: true })}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
