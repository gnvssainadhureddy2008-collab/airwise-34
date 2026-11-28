import { RefreshCw } from "lucide-react";
import AqiGauge from "@/components/air/AqiGauge";
import { clampAqi } from "@/lib/aqi";

function formatLiveTime(time) {
  if (!time || typeof time !== "string") return "";
  const part = time.slice(11, 16);
  return part || "";
}

export default function AirCard({
  label,
  place,
  activeAqi,
  band,
  override,
  onOverride,
  live,
  liveState,
  onRefresh,
}) {
  const badge =
    override !== null
      ? "Your value"
      : liveState === "ok"
        ? live?.approx
          ? "Nearby"
          : "Live"
        : place
          ? "Annual"
          : "No figure";

  return (
    <div className="air-glass air-lift air-sweep p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--ink-mute)]">
            Your air
          </p>
          <h2 className="font-display text-[1.55rem] font-semibold leading-tight text-[var(--ink)]">
            {label}
          </h2>
        </div>
        <span className="rounded-full border border-[var(--glass-border)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--ink-mute)]">
          {badge}
        </span>
      </div>

      <div className="mt-2">
        <AqiGauge aqi={activeAqi} band={band} />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-[var(--glass-border)] bg-[var(--chip-bg)] px-3.5 py-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--ink-mute)]">
            PM2.5 annual
          </p>
          <p className="mt-1 font-display text-[1.3rem] font-semibold leading-none text-[var(--ink)]">
            {place ? place.pm25.toFixed(1) : "—"}
            <span className="ml-1 text-[11px] font-medium text-[var(--ink-mute)]">µg/m³</span>
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--glass-border)] bg-[var(--chip-bg)] px-3.5 py-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--ink-mute)]">
            World rank
          </p>
          <p className="mt-1 font-display text-[1.3rem] font-semibold leading-none text-[var(--ink)]">
            {place ? `#${place.rank}` : "—"}
            <span className="ml-1 text-[11px] font-medium text-[var(--ink-mute)]">of 143</span>
          </p>
        </div>
      </div>

      <div className="mt-4 min-h-[62px] rounded-2xl border border-[var(--glass-border)] bg-[var(--chip-bg)] px-3.5 py-2.5">
        {liveState === "loading" ? (
          <p className="text-[12.5px] text-[var(--ink-mute)]">Looking up a live reading…</p>
        ) : null}

        {liveState === "ok" && live ? (
          <>
            <div className="flex items-start justify-between gap-2">
              <p className="text-[12.5px] font-semibold text-[var(--ink)]">
                Live AQI {live.aqi} ·{" "}
                {live.approx ? (
                  <>
                    nearest reading
                    {live.source?.distanceKm ? ` ~${live.source.distanceKm} km away` : " nearby"}
                  </>
                ) : (
                  <>
                    {live.place.name}
                    {live.scope === "capital" ? " (capital)" : ""}
                    {live.place.country ? `, ${live.place.country}` : ""}
                  </>
                )}
              </p>
              <button
                type="button"
                onClick={onRefresh}
                aria-label="Refresh the live reading"
                className="air-focus -mr-1 -mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--ink-mute)] transition-colors hover:text-[var(--ink)]"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-1 text-[11px] leading-snug text-[var(--ink-mute)]">
              {live.pm25 != null ? `PM2.5 ${live.pm25} µg/m³ · ` : ""}
              {formatLiveTime(live.time) ? `updated ${formatLiveTime(live.time)} local · ` : ""}
              {live.approx
                ? `closest provider point to ${label}${live.source?.name ? `, near ${live.source.name}` : ""} — Open-Meteo / Copernicus CAMS.`
                : live.scope === "capital"
                  ? "live modelled reading at the country's capital, from Open-Meteo / Copernicus CAMS."
                  : "live modelled reading from Open-Meteo / Copernicus CAMS; may differ from ground sensors."}
            </p>
          </>
        ) : null}

        {liveState === "failed" ? (
          <p className="text-[12.5px] leading-snug text-[var(--ink-soft)]">
            No live reading for this place right now. Showing the IQAir annual snapshot.
          </p>
        ) : null}

        {liveState === "idle" ? (
          <p className="text-[12.5px] leading-snug text-[var(--ink-mute)]">
            Search a place to pull a live reading alongside the annual figure.
          </p>
        ) : null}
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between">
          <label htmlFor="aqi-override" className="text-[12px] font-semibold text-[var(--ink-soft)]">
            Today's AQI
          </label>
          <span className="text-[12px] font-semibold text-[var(--ink)]">{activeAqi}</span>
        </div>
        <input
          id="aqi-override"
          type="range"
          min="10"
          max="500"
          step="1"
          value={activeAqi}
          onChange={(event) => onOverride(clampAqi(event.target.value))}
          className="air-focus mt-2 h-11 w-full cursor-pointer"
          style={{ accentColor: "var(--accent)" }}
          aria-label="Set today's AQI between 10 and 500"
        />
        <div className="flex items-center justify-between text-[11px] text-[var(--ink-mute)]">
          <span>10</span>
          {override !== null ? (
            <button
              type="button"
              onClick={() => onOverride(null)}
              className="air-focus font-semibold text-[var(--accent-ink)] underline-offset-2 hover:underline"
            >
              Use the dataset figure
            </button>
          ) : (
            <span>Drag to override</span>
          )}
          <span>500</span>
        </div>
      </div>
    </div>
  );
}