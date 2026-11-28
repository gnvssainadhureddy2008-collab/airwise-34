import { useState } from "react";
import { Check, Copy, MessageCircle } from "lucide-react";

const LINES = [
  { key: "routine", label: "Today" },
  { key: "indoor", label: "Indoors" },
  { key: "swaps", label: "Swap" },
];

function shareText(label, aqi, band, plan) {
  const lines = [`AirWise plan for ${label}`, `Right now: AQI ${aqi} · ${band.label}`, ""];
  LINES.forEach(({ key, label: head }) => {
    const item = plan?.[key]?.[0];
    if (item) lines.push(`${head}: ${item.tip} (${item.impact})`);
  });
  lines.push("", "Made with AirWise");
  return lines.join("\n");
}

export default function ShareCard({ label, activeAqi, band, plan }) {
  const [copied, setCopied] = useState(false);
  const text = shareText(label, activeAqi, band, plan);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="air-glass air-lift mt-4 p-6 sm:p-7" aria-labelledby="share-title">
      <div className="grid gap-5 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--ink-mute)]">
            Share the plan
          </p>
          <h3 id="share-title" className="mt-1 font-display text-[1.5rem] font-semibold text-[var(--ink)]">
            Send it to your family
          </h3>

          <div className="mt-3 rounded-2xl border border-[var(--glass-border)] bg-[var(--chip-bg)] p-4">
            <p className="text-[13px] font-semibold text-[var(--ink)]">
              {label} · AQI {activeAqi} · {band.label}
            </p>
            <ul className="mt-2 space-y-1.5">
              {LINES.map(({ key, label: head }) => {
                const item = plan?.[key]?.[0];
                if (!item) return null;
                return (
                  <li key={key} className="text-[13px] leading-relaxed text-[var(--ink-soft)]">
                    <span className="font-semibold text-[var(--ink)]">{head}: </span>
                    {item.tip}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-2 lg:col-span-5">
          <a
            href={`https://wa.me/?text=${encodeURIComponent(text)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="air-btn air-focus flex h-12 items-center justify-center gap-2 px-5 text-[14px]"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Share on WhatsApp
          </a>
          <button
            type="button"
            onClick={copy}
            className="air-btn-ghost air-focus flex h-12 items-center justify-center gap-2 px-5 text-[14px]"
          >
            {copied ? (
              <Check className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Copy className="h-4 w-4" aria-hidden="true" />
            )}
            {copied ? "Copied to clipboard" : "Copy as text"}
          </button>
        </div>
      </div>
    </section>
  );
}