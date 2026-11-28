import { useCountUp } from "@/lib/use-count-up";

function Stat({ value, suffix, label, accent }) {
  const shown = useCountUp(value);
  const display = Number.isInteger(value) ? Math.round(shown) : shown.toFixed(1);
  return (
    <div className="rounded-2xl border border-[var(--glass-border)] bg-[var(--chip-bg)] p-4">
      <p className="font-display text-[1.7rem] font-semibold leading-none" style={{ color: accent }}>
        {display}
        <span className="ml-1 text-[12px] font-medium text-[var(--ink-mute)]">{suffix}</span>
      </p>
      <p className="mt-1.5 text-[12px] font-medium text-[var(--ink-soft)]">{label}</p>
    </div>
  );
}

export default function Totals({ totals }) {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <Stat value={totals.co2} suffix="kg / week" label="CO2 you can save" accent="var(--accent-ink)" />
      <Stat value={totals.exposure} suffix="% less" label="PM2.5 exposure avoided" accent="var(--violet)" />
      <Stat value={totals.days} suffix="days" label="To build the habit" accent="var(--amber)" />
    </div>
  );
}