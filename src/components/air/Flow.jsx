import { useState } from "react";
import { ArrowLeft, ArrowRight, Loader2, Sparkles, X } from "lucide-react";

const HOUSEHOLD = [
  { value: "kids", label: "Kids under 12" },
  { value: "elders", label: "Elders 65+" },
  { value: "asthma", label: "Asthma or allergies" },
  { value: "pets", label: "Pets" },
];

const COMMUTE = [
  { value: "walk", label: "I walk" },
  { value: "cycle", label: "I cycle" },
  { value: "bus", label: "Bus / metro" },
  { value: "car", label: "Car" },
  { value: "two-wheeler", label: "Two-wheeler" },
  { value: "wfh", label: "Work from home" },
];

const COOKING = [
  { value: "gas", label: "LPG / piped gas" },
  { value: "electric", label: "Electric / induction" },
  { value: "wood", label: "Firewood" },
  { value: "kerosene", label: "Kerosene" },
];

const STEPS = ["Location", "Household", "Plan"];

export default function Flow({
  step,
  onStep,
  label,
  activeAqi,
  band,
  place,
  profile,
  onProfile,
  onCreate,
  loading,
}) {
  const canContinue = profile.commute !== "" && profile.cooking !== "";
  const [draft, setDraft] = useState("");
  const people = profile.people || [];

  const householdText = [
    ...profile.groups.map((g) => HOUSEHOLD.find((h) => h.value === g)?.label).filter(Boolean),
    ...people,
  ].join(", ");

  const addPerson = (event) => {
    event.preventDefault();
    const name = draft.trim();
    if (!name) return;
    if (!people.some((person) => person.toLowerCase() === name.toLowerCase())) {
      onProfile({ ...profile, people: [...people, name] });
    }
    setDraft("");
  };

  const removePerson = (name) => {
    onProfile({ ...profile, people: people.filter((person) => person !== name) });
  };

  const toggleGroup = (value) => {
    onProfile({
      ...profile,
      groups: profile.groups.includes(value)
        ? profile.groups.filter((item) => item !== value)
        : [...profile.groups, value],
    });
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-8" aria-labelledby="flow-title">
      <div className="air-glass p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--ink-mute)]">
              Step {step} of 3
            </p>
            <h2 id="flow-title" className="font-display text-[1.9rem] font-semibold leading-tight text-[var(--ink)] sm:text-[2.3rem]">
              {step === 1 ? "Confirm your place" : step === 2 ? "Who is at home?" : "Ready for your plan"}
            </h2>
          </div>
          <div className="flex gap-1.5" aria-hidden="true">
            {STEPS.map((name, index) => (
              <span
                key={name}
                className="h-1.5 w-12 rounded-full transition-opacity duration-300"
                style={{
                  background: index < step ? "var(--accent)" : "var(--glass-border)",
                  opacity: index < step ? 1 : 0.6,
                }}
              />
            ))}
          </div>
        </div>

        <div className="mt-6">
          {step === 1 ? (
            <div className="air-pop">
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--glass-border)] bg-[var(--chip-bg)] p-4 sm:p-5">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--ink-mute)]">
                    Selected
                  </p>
                  <p className="mt-1 font-display text-[1.4rem] font-semibold leading-tight text-[var(--ink)]">
                    {label}
                  </p>
                  <p className="mt-1 text-[13px] text-[var(--ink-soft)]">
                    {place ? `Annual PM2.5 ${place.pm25.toFixed(1)} µg/m³ · world rank #${place.rank}` : "No annual figure in the dataset for this place"}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-display text-[2rem] font-semibold leading-none" style={{ color: band.color }}>
                    {activeAqi}
                  </p>
                  <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--ink-mute)]">
                    US AQI
                  </p>
                </div>
              </div>
              <p className="mt-3 text-[13px] text-[var(--ink-mute)]">
                Wrong place?{" "}
                <a href="#top" className="air-focus font-semibold text-[var(--accent-ink)] underline-offset-2 hover:underline">
                  Search another country or city
                </a>
                .
              </p>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="air-pop space-y-6">
              <div>
                <p className="text-[13px] font-semibold text-[var(--ink)]">Who is at home?</p>
                <p className="mt-0.5 text-[12.5px] text-[var(--ink-mute)]">Pick as many as apply.</p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {HOUSEHOLD.map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => toggleGroup(item.value)}
                      data-on={profile.groups.includes(item.value) ? "true" : "false"}
                      aria-pressed={profile.groups.includes(item.value)}
                      className="air-chip air-focus"
                    >
                      <span className="air-chip-dot h-1.5 w-1.5 rounded-full" style={{ background: "var(--ink-mute)" }} />
                      {item.label}
                    </button>
                  ))}
                </div>

                <form onSubmit={addPerson} className="mt-3 flex gap-2">
                  <input
                    id="person-at-home"
                    type="text"
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    placeholder="Add anyone else at home"
                    maxLength={40}
                    aria-label="Add anyone else at home"
                    className="air-focus h-11 min-w-0 flex-1 rounded-2xl border border-[var(--glass-border)] bg-[var(--chip-bg)] px-3.5 text-[14px] text-[var(--ink)] placeholder:text-[var(--ink-mute)]"
                  />
                  <button
                    type="submit"
                    disabled={!draft.trim()}
                    className="air-btn air-focus h-11 px-4 text-[13px]"
                  >
                    Add
                  </button>
                </form>

                {people.length ? (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {people.map((person) => (
                      <button
                        key={person}
                        type="button"
                        onClick={() => removePerson(person)}
                        aria-label={`Remove ${person}`}
                        className="air-chip air-focus"
                      >
                        {person}
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>

              <div>
                <p className="text-[13px] font-semibold text-[var(--ink)]">How do you get around?</p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {COMMUTE.map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => onProfile({ ...profile, commute: item.value })}
                      data-on={profile.commute === item.value ? "true" : "false"}
                      aria-pressed={profile.commute === item.value}
                      className="air-chip air-focus"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[13px] font-semibold text-[var(--ink)]">What do you cook on?</p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {COOKING.map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => onProfile({ ...profile, cooking: item.value })}
                      data-on={profile.cooking === item.value ? "true" : "false"}
                      aria-pressed={profile.cooking === item.value}
                      className="air-chip air-focus"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : null}

          {step === 3 ? (
            <div className="air-pop">
              <dl className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-[var(--glass-border)] bg-[var(--chip-bg)] p-4">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--ink-mute)]">Place</dt>
                  <dd className="mt-1 text-[14px] font-semibold text-[var(--ink)]">{label}</dd>
                  <dd className="text-[12.5px] text-[var(--ink-mute)]">US AQI {activeAqi} · {band.label}</dd>
                </div>
                <div className="rounded-2xl border border-[var(--glass-border)] bg-[var(--chip-bg)] p-4">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--ink-mute)]">Household</dt>
                  <dd className="mt-1 text-[14px] font-semibold text-[var(--ink)]">
                    {householdText || "No vulnerable groups"}
                  </dd>
                </div>
                <div className="rounded-2xl border border-[var(--glass-border)] bg-[var(--chip-bg)] p-4">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--ink-mute)]">Commute</dt>
                  <dd className="mt-1 text-[14px] font-semibold text-[var(--ink)]">
                    {COMMUTE.find((c) => c.value === profile.commute)?.label || "—"}
                  </dd>
                </div>
                <div className="rounded-2xl border border-[var(--glass-border)] bg-[var(--chip-bg)] p-4">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--ink-mute)]">Cooking fuel</dt>
                  <dd className="mt-1 text-[14px] font-semibold text-[var(--ink)]">
                    {COOKING.find((c) => c.value === profile.cooking)?.label || "—"}
                  </dd>
                </div>
              </dl>
            </div>
          ) : null}
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onStep(Math.max(1, step - 1))}
            disabled={step === 1 || loading}
            className="air-btn-ghost air-focus flex h-12 items-center gap-2 px-4 text-[14px]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </button>

          {step < 3 ? (
            <button
              type="button"
              onClick={() => onStep(step + 1)}
              disabled={step === 2 && !canContinue}
              className="air-btn air-focus flex h-12 items-center gap-2 px-5 text-[14px]"
            >
              Next
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onCreate}
              disabled={loading}
              className="air-btn air-focus flex h-12 items-center gap-2 px-5 text-[14px]"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Sparkles className="h-4 w-4" aria-hidden="true" />}
              {loading ? "Writing your plan…" : "Create my plan"}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}