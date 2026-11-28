import { bandFor } from "@/lib/aqi";

function hourOf(stamp) {
  return typeof stamp === "string" ? `${stamp.slice(11, 13)}:00` : "";
}

function average(list) {
  return list.reduce((sum, value) => sum + value, 0) / Math.max(1, list.length);
}

export default function Outlook({ outlook, liveState, label }) {
  const points = Array.isArray(outlook) ? outlook : [];

  if (points.length < 6) {
    if (liveState !== "loading") return null;
    return (
      <div className="air-glass p-5 sm:p-6" aria-busy="true" aria-live="polite">
        <span className="sr-only">Loading the next 24 hours…</span>
        <div className="air-skeleton h-4 w-36" />
        <div className="mt-4 flex h-20 items-end gap-[3px]">
          {Array.from({ length: 24 }).map((_, index) =>
          <div key={index} className="air-skeleton h-12 flex-1 rounded-t-[3px]" />
          )}
        </div>
      </div>);

  }

  const values = points.map((point) => point.aqi);
  const low = Math.min(...values);
  const high = Math.max(...values);
  const best = points[values.indexOf(low)];
  const peak = points[values.indexOf(high)];
  const half = Math.ceil(points.length / 2);
  const delta = Math.round(average(values.slice(half)) - average(values.slice(0, half)));
  const trend = delta <= -8 ? "cleaning up" : delta >= 8 ? "getting worse" : "holding steady";
  const floor = Math.max(low - 15, 0);
  const span = Math.max(high - floor, 1);

  return null;

















































}