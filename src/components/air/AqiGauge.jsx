import { useCountUp } from "@/lib/use-count-up";

const RADIUS = 84;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function AqiGauge({ aqi, band }) {
  const display = useCountUp(aqi);
  const progress = Math.min(1, Math.max(0, aqi / 300));

  return (
    <div className="flex flex-col items-center">
      <div className="relative">
        <svg
          width="200"
          height="200"
          viewBox="0 0 210 210"
          role="img"
          aria-label={`US AQI ${aqi}, ${band.label}`}
          className="block"
        >
          <circle cx="105" cy="105" r={RADIUS} fill="none" stroke="rgba(120,145,170,0.22)" strokeWidth="13" />
          <circle
            cx="105"
            cy="105"
            r={RADIUS}
            fill="none"
            stroke={band.color}
            strokeWidth="13"
            strokeLinecap="round"
            transform="rotate(-90 105 105)"
            style={{
              strokeDasharray: CIRCUMFERENCE,
              strokeDashoffset: CIRCUMFERENCE * (1 - progress),
              transition: "stroke-dashoffset 1s cubic-bezier(.22,.61,.36,1)",
            }}
          />
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-[3rem] font-semibold leading-none text-[var(--ink)]">
            {Math.round(display)}
          </span>
          <span className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--ink-mute)]">
            US AQI
          </span>
        </div>
      </div>

      <div
        className="mt-3 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[13px] font-semibold"
        style={{ background: `${band.color}1f`, color: band.color }}
      >
        <span className="h-2 w-2 rounded-full" style={{ background: band.color }} />
        {band.label}
      </div>
    </div>
  );
}