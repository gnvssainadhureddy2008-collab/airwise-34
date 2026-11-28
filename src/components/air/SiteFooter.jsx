export default function SiteFooter() {
  return (
    <footer className="mx-auto max-w-6xl px-4 pb-10">
      <div className="air-glass p-6 sm:p-8">
        <div className="grid gap-6 md:grid-cols-3">
          <div>
            <p className="font-display text-[1.3rem] font-semibold text-[var(--ink)]">AirWise</p>
            <p className="mt-2 text-[13px] leading-relaxed text-[var(--ink-mute)]">
              Breathe smarter through smog season. Built for families and communities living with urban
              air pollution.
            </p>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--ink-mute)]">
              Responsible AI
            </p>
            <p className="mt-2 text-[13px] leading-relaxed text-[var(--ink-soft)]">
              Plans are generated suggestions, not medical advice. AirWise does not diagnose or treat any
              condition. If someone in your home has a heart or lung condition, follow their clinician's
              guidance first.
            </p>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--ink-mute)]">
              Sources
            </p>
            <ul className="mt-2 space-y-1.5 text-[13px] text-[var(--ink-soft)]">
              <li>IQAir 2025 World Air Quality Report — annual PM2.5</li>
              <li>Open-Meteo / Copernicus CAMS — live readings</li>
              <li>US EPA — PM2.5 to AQI breakpoints</li>
              <li>WHO — 5 µg/m³ annual guideline</li>
            </ul>
          </div>
        </div>

        <p className="mt-6 border-t border-[var(--glass-border)] pt-4 text-[12px] text-[var(--ink-mute)]">
          Annual figures are national averages. Live readings are modelled from satellite and ground data and
          may differ from a sensor on your street.
        </p>
      </div>
    </footer>
  );
}