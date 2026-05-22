import { fmt } from "@/lib/utils";

export function TopStats({ metrics, period }: { metrics: any[]; period: any }) {
  return (
    <div className="grid grid-cols-2 md:flex md:items-end gap-3 md:gap-14 mb-5 md:mb-7">
      {metrics.slice(0, 4).map(m => {
        const plan = m.plans[0]?.value ?? 0;
        const actual = m.actuals[0]?.value ?? 0;
        return (
          <div key={m.id} className="flex flex-col gap-0.5">
            <div className="label-cap">{m.name}</div>
            <div className="flex items-baseline gap-1">
              <span className="num text-[20px] md:num-md">
                {fmt(actual, m.unit, { compact: true })}
              </span>
              <span className="text-[10px] md:text-[12px] text-muted">
                / {fmt(plan, m.unit, { compact: true })}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
