import { useState } from "react";
import { RotateCcw } from "lucide-react";

const CARDS = [
  {
    tag: "MYTH",
    claim: "If the AQI is in the “good” range, outdoor exercise is always safe.",
    truth:
      "Air is only one input. Ozone peaks on hot sunny afternoons even when PM2.5 is low, and pollen is not counted in AQI at all.",
  },
  {
    tag: "MYTH",
    claim: "One air purifier makes the whole home safe.",
    truth:
      "A purifier cleans the room it sits in and the air it can pull. Seal the gaps, keep the door shut, and size the unit to the room volume.",
  },
  {
    tag: "MYTH",
    claim: "Smog only matters on the worst days.",
    truth:
      "Most harm comes from the ordinary days. Living at 40 µg/m³ year round costs more healthy life than one hazardous week.",
  },
  {
    tag: "MYTH",
    claim: "A cloth mask protects you from smog.",
    truth:
      "Cloth stops droplets, not fine particles. Only a well-fitted N95 or KN95 filters PM2.5, and only while it seals to your face.",
  },
];

export default function Learn() {
  const [flipped, setFlipped] = useState(() => CARDS.map(() => false));

  const toggle = (index) => {
    setFlipped((prev) => prev.map((value, i) => (i === index ? !value : value)));
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-10" aria-labelledby="learn-title">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--ink-mute)]">Learn</p>
          <h2 id="learn-title" className="font-display text-[2rem] font-semibold leading-tight text-[var(--ink)] sm:text-[2.4rem]">
            Myth or fact
          </h2>
        </div>
        <p className="flex items-center gap-2 text-[13px] text-[var(--ink-mute)]">
          <RotateCcw className="h-4 w-4" /> Tap a card to flip it
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {CARDS.map((card, index) => (
          <button
            key={card.claim}
            type="button"
            onClick={() => toggle(index)}
            aria-pressed={flipped[index]}
            aria-label={`${card.claim} — reveal the answer`}
            className="air-flip air-focus air-pop"
            style={{ animationDelay: `${index * 0.06}s` }}
          >
            <div className="air-flip-inner" data-flipped={flipped[index] ? "true" : "false"}>
              <div className="air-flip-face air-glass air-sweep p-6">
                <span className="inline-flex rounded-full bg-[var(--chip-bg)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--ink-mute)]">
                  Claim
                </span>
                <p className="mt-3 font-display text-[1.15rem] font-semibold leading-snug text-[var(--ink)]">
                  {card.claim}
                </p>
                <p className="mt-4 text-[12.5px] font-medium text-[var(--ink-mute)]">Tap to reveal →</p>
              </div>

              <div className="air-flip-face air-flip-back air-glass p-6">
                <span
                  className="inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--accent-ink)]"
                  style={{ background: "rgba(13,148,136,0.16)" }}
                >
                  {card.tag}
                </span>
                <p className="mt-3 text-[14px] leading-relaxed text-[var(--ink-soft)]">{card.truth}</p>
                <p className="mt-4 text-[12.5px] font-medium text-[var(--ink-mute)]">← Tap to go back</p>
              </div>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}