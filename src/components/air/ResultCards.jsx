import { useState } from "react";
import { ChevronDown, HeartPulse, Home, Leaf, Sunrise } from "lucide-react";

const GROUPS = [
  { key: "routine", title: "Today's routine", Icon: Sunrise, accent: "#0d9488" },
  { key: "indoor", title: "Indoor air hacks", Icon: Home, accent: "#6d4aff" },
  { key: "swaps", title: "Sustainable swaps", Icon: Leaf, accent: "#059669" },
  { key: "alerts", title: "For your family", Icon: HeartPulse, accent: "#e11d48" },
];

function impactTone(impact) {
  if (/co2|kg/i.test(impact)) return { bg: "rgba(180,83,9,0.16)", fg: "var(--amber)" };
  if (/%/.test(impact)) return { bg: "rgba(13,148,136,0.16)", fg: "var(--accent-ink)" };
  return { bg: "rgba(109,74,255,0.16)", fg: "var(--violet)" };
}

export default function ResultCards({ plan }) {
  const [open, setOpen] = useState({});

  const toggle = (id) => setOpen((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {GROUPS.map((group, groupIndex) => {
        const items = Array.isArray(plan[group.key]) ? plan[group.key] : [];
        return (
          <article
            key={group.key}
            className="air-glass air-lift air-sweep air-pop p-6"
            style={{ animationDelay: `${groupIndex * 0.09}s` }}
          >
            <div className="flex items-center gap-2.5">
              <span
                className="flex h-9 w-9 items-center justify-center rounded-xl"
                style={{ background: `${group.accent}1f`, color: group.accent }}
              >
                <group.Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <h3 className="font-display text-[1.15rem] font-semibold text-[var(--ink)]">{group.title}</h3>
            </div>

            <ul className="mt-4 space-y-4">
              {items.map((item, index) => {
                const id = `${group.key}-${index}`;
                const tone = impactTone(item.impact || "");
                const expanded = Boolean(open[id]);
                return (
                  <li key={id} className="border-b border-[var(--glass-border)] pb-4 last:border-0 last:pb-0">
                    <p className="text-[14px] font-medium leading-relaxed text-[var(--ink)]">{item.tip}</p>

                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span
                        className="inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold tracking-tight"
                        style={{ background: tone.bg, color: tone.fg }}
                      >
                        {item.impact}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggle(id)}
                        aria-expanded={expanded}
                        className="air-focus inline-flex items-center gap-1 rounded-full px-1.5 py-1 text-[11.5px] font-semibold text-[var(--ink-mute)] hover:text-[var(--ink)]"
                      >
                        Why this works
                        <ChevronDown
                          className="h-3.5 w-3.5 transition-transform duration-300"
                          style={{ transform: expanded ? "rotate(180deg)" : "rotate(0deg)" }}
                          aria-hidden="true"
                        />
                      </button>
                    </div>

                    {expanded ? (
                      <p className="mt-2 rounded-xl border border-[var(--glass-border)] bg-[var(--chip-bg)] px-3 py-2 text-[12.5px] leading-relaxed text-[var(--ink-soft)]">
                        {item.why}
                      </p>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </article>
        );
      })}
    </div>
  );
}