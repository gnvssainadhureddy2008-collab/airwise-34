import { useState } from "react";
import { bandFor } from "@/lib/aqi";

// A modelled typical daily pattern around the current reading. Not a forecast.
const HOUR_FACTOR = [
  1.16, 1.2, 1.22, 1.18, 1.1, 1.0, 0.92, 0.84, 0.78, 0.72, 0.66, 0.62,
  0.58, 0.57, 0.6, 0.65, 0.73, 0.85, 0.97, 1.06, 1.11, 1.14, 1.17, 1.18,
];

const pad = (n) => String(n).padStart(2, "0");

export default function BestHours({ aqi }) {
  const hours = HOUR_FACTOR.map((factor, hour) => ({
    hour,
    value: Math.round(aqi * factor),
    band: bandFor(aqi * factor),
  }));

  const cleanest = hours.reduce((best, item) => (item.value < best.value ? item : best), hours[0]);
  const windowStart = Math.max(0, cleanest.hour - 1);
  const windowEnd = Math.min(23, cleanest.hour + 2);

  const [active, setActive] = useState(null);
  const shown = active ?? cleanest;
  const peak = Math.max(...hours.map((h) => h.value));

  return (
    <section className="air-glass air-lift h-full p-6 sm:p-7" aria-labelledby="hours-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="hours-title" className="font-display text-[1.4rem] font-semibold text-[var(--ink)]">
          Best hours outdoors
        </h2>
        <span className="rounded-full border border-[var(--glass-border)] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--ink-mute)]">
          Modelled
        </span>
      </div>

      <p className="mt-1 text-[13px] text-[var(--ink-mute)]">
        Cleanest window:{" "}
        <span className="font-semibold text-[var(--ink)]">
          {pad(windowStart)}:00–{pad(windowEnd + 1)}:00
        </span>{" "}
        · around {cleanest.value} AQI
      </p>

      <div className="mt-4 flex h-28 items-end gap-[3px]" role="group" aria-label="Hourly air quality pattern">
        {hours.map((item) => {
          const inWindow = item.hour >= windowStart && item.hour <= windowEnd;
          const height = Math.max(12, Math.round((item.value / peak) * 100));
          return (
            <button
              key={item.hour}
              type="button"
              onMouseEnter={() => setActive(item)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(item)}
              onBlur={() => setActive(null)}
              aria-label={`${pad(item.hour)}:00, AQI ${item.value}, ${item.band.label}`}
              className="air-focus group relative flex-1 rounded-md"
              style={{ height: `${height}%`, minHeight: "12px" }}
            >
              <span
                className="absolute inset-0 rounded-md transition-opacity duration-200"
                style={{
                  background: item.band.color,
                  opacity: inWindow ? 1 : active && active.hour === item.hour ? 1 : 0.42,
                }}
              />
              {inWindow ? (
                <span className="absolute -inset-x-[1px] inset-y-0 rounded-md ring-1 ring-white/70" />
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="mt-2 flex justify-between text-[11px] font-medium text-[var(--ink-mute)]">
        <span>00:00</span>
        <span>06:00</span>
        <span>12:00</span>
        <span>18:00</span>
        <span>23:00</span>
      </div>

      <div className="mt-3 rounded-2xl border border-[var(--glass-border)] bg-[var(--chip-bg)] px-3.5 py-2.5 text-[13px]">
        <span className="font-semibold text-[var(--ink)]">
          {pad(shown.hour)}:00 · AQI {shown.value}
        </span>
        <span className="ml-2" style={{ color: shown.band.color }}>
          {shown.band.label}
        </span>
      </div>

      <p className="mt-3 text-[12px] leading-relaxed text-[var(--ink-mute)]">
        A modelled typical day built from your current reading, not a forecast: pollution usually dips in
        the afternoon when the boundary layer lifts, and peaks before sunrise and after sunset.
      </p>
    </section>
  );
}