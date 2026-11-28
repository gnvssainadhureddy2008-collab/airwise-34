import { formatPm, whoText } from "@/lib/aqi";
import { TOTAL_RANKED } from "@/lib/air-data";

function Row({ label, value, hint }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-[var(--glass-border)] py-2.5 last:border-0">
      <dt className="text-[13px] font-medium text-[var(--ink-mute)]">{label}</dt>
      <dd className="text-right">
        <span className="block text-[15px] font-semibold text-[var(--ink)]">{value}</span>
        {hint ? <span className="mt-0.5 block text-[12px] text-[var(--ink-mute)]">{hint}</span> : null}
      </dd>
    </div>
  );
}

export default function PlaceFacts({ place, annualAqi, label, stateNote, sourceNote }) {
  return (
    <section className="air-glass air-lift air-sweep h-full p-6 sm:p-7" aria-labelledby="facts-title">
      <div className="flex items-center justify-between gap-3">
        <h2 id="facts-title" className="font-display text-[1.4rem] font-semibold text-[var(--ink)]">
          {place ? "What the data says" : "No annual figure"}
        </h2>
        <span className="rounded-full border border-[var(--glass-border)] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--ink-mute)]">
          Annual
        </span>
      </div>

      {place ? (
        <>
          <p className="mt-1 text-[13px] text-[var(--ink-mute)]">
            {place.name} · IQAir 2025 annual mean PM2.5
          </p>

          <dl className="mt-3">
            <Row label="PM2.5 annual mean" value={`${formatPm(place.pm25)} µg/m³`} />
            <Row label="Approximate US AQI" value={annualAqi} hint="Converted with the EPA breakpoints" />
            <Row label="Against WHO guideline" value={whoText(place.pm25)} hint="WHO annual guideline: 5 µg/m³" />
            <Row label="World rank" value={`#${place.rank} of ${TOTAL_RANKED}`} hint="Highest annual PM2.5 first" />
          </dl>
        </>
      ) : (
        <div className="mt-3 rounded-2xl border border-[var(--glass-border)] bg-[var(--chip-bg)] p-4">
          <p className="text-[13.5px] leading-relaxed text-[var(--ink-soft)]">
            The IQAir 2025 dataset has no annual figure for {label}. We will not invent one — use the
            “Today's AQI” slider to set today's reading and the plan will follow that number.
          </p>
        </div>
      )}

      {stateNote ? (
        <p className="mt-3 rounded-2xl border border-[var(--glass-border)] bg-[var(--chip-bg)] p-3 text-[12.5px] leading-relaxed text-[var(--ink-soft)]">
          {stateNote}
        </p>
      ) : null}

      <p className="mt-3 text-[12px] leading-relaxed text-[var(--ink-mute)]">
        {sourceNote ||
          "Source: IQAir 2025 World Air Quality Report. Annual averages understate winter peaks — a country can average 49 µg/m³ and still hit 400 on a bad January morning."}
      </p>
    </section>
  );
}