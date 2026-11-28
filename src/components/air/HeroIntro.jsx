import { ArrowRight, Search } from "lucide-react";

export default function HeroIntro({
  query,
  onQuery,
  onSubmit,
  onPick,
  popular,
  suggestions,
  error,
}) {
  return (
    <div>
      <p className="inline-flex items-center gap-2 rounded-full border border-[var(--glass-border)] bg-[var(--chip-bg)] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--ink-soft)]">
        <span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--accent)" }} />
        143 countries · IQAir 2025
      </p>

      <h1 className="mt-4 font-display text-[2.7rem] font-semibold leading-[0.98] tracking-[-0.02em] text-[var(--ink)] sm:text-[3.5rem] lg:text-[4.1rem]">
        <span className="air-word" style={{ animationDelay: "0s" }}>
          Breathe
        </span>{" "}
        <span className="air-word" style={{ animationDelay: "0.07s" }}>
          smarter
        </span>{" "}
        <span className="air-word" style={{ animationDelay: "0.14s" }}>
          through
        </span>{" "}
        <span className="air-word italic text-[var(--accent-ink)]" style={{ animationDelay: "0.21s" }}>
          smog
        </span>{" "}
        <span className="air-word italic text-[var(--accent-ink)]" style={{ animationDelay: "0.28s" }}>
          season
        </span>
      </h1>

      <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[var(--ink-soft)] sm:text-[17px]">
        Know the air where you live, then change what you can actually control: the hours you go out, the
        air inside, and the swaps that cut your own footprint.
      </p>

      <form onSubmit={onSubmit} className="mt-6" role="search">
        <div className="air-glass flex items-center gap-2 p-2 pl-4">
          <Search className="h-5 w-5 shrink-0 text-[var(--ink-mute)]" aria-hidden="true" />
          <input
            list="airwise-places"
            value={query}
            onChange={(event) => onQuery(event.target.value)}
            placeholder="Country or city — India, Delhi, USA"
            aria-label="Search a country or city"
            autoComplete="off"
            className="h-12 w-full min-w-0 bg-transparent text-[16px] text-[var(--ink)] placeholder:text-[var(--ink-mute)] focus:outline-none"
          />
          <button type="submit" className="air-btn air-focus flex h-12 shrink-0 items-center gap-2 px-4 text-[14px]">
            <span className="hidden sm:inline">Search</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <datalist id="airwise-places">
          {suggestions.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
      </form>

      <div className="mt-3 flex flex-wrap gap-2">
        {popular.map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => onPick(name)}
            className="air-chip air-focus"
          >
            {name}
          </button>
        ))}
      </div>

      {error ? (
        <p
          role="alert"
          className="mt-3 rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg-strong)] px-4 py-3 text-[13px] font-medium text-[var(--danger)]"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}