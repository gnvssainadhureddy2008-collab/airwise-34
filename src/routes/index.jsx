import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Sparkles } from "lucide-react";
import Sky from "@/components/air/Sky";
import Nav from "@/components/air/Nav";
import HeroIntro from "@/components/air/HeroIntro";
import AirCard from "@/components/air/AirCard";
import Flow from "@/components/air/Flow";
import Totals from "@/components/air/Totals";
import ResultCards from "@/components/air/ResultCards";
import ShareCard from "@/components/air/ShareCard";
import PlaceFacts from "@/components/air/PlaceFacts";
import BestHours from "@/components/air/BestHours";
import Outlook from "@/components/air/Outlook";
import Learn from "@/components/air/Learn";
import SiteFooter from "@/components/air/SiteFooter";
import ThemeTransition from "@/components/air/ThemeTransition";
import Tutorial from "@/components/air/Tutorial";
import { bandFor, pm25ToAqi } from "@/lib/aqi";
import { POPULAR, SUGGESTIONS, countryByName, findCountry } from "@/lib/air-data";
import { buildFallbackPlan, computeTotals } from "@/lib/plan-fallback";
import { fetchAirByCoords, fetchLiveAir, generateAirPlan } from "@/lib/server-fns";

const DEFAULT_PLACE = { name: "India", pm25: 48.9, rank: 6 };
const DEFAULT_PROFILE = { groups: [], people: [], commute: "", cooking: "" };

const PLACE_KEY = "airwise:last-place";
const TUTORIAL_KEY = "airwise:tutorial-seen";

// The place a visitor last searched is remembered, so they land on their own air next time.
function readStoredPlace() {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(PLACE_KEY) || "null");
    return typeof parsed?.term === "string" && parsed.term ? parsed : null;
  } catch {
    return null;
  }
}

function rememberPlace(term) {
  try {
    window.localStorage.setItem(PLACE_KEY, JSON.stringify({ term }));
  } catch {
    // storage unavailable: the visit still works
  }
}

export const Route = createFileRoute("/")({
  component: Home,
  head: () => ({
    meta: [
      { title: "AirWise — Breathe smarter through smog season" },
      {
        name: "description",
        content:
          "Real air quality for 143 countries, live readings, and a personal plan for smog season: routines, indoor air hacks and low-emission swaps.",
      },
    ],
  }),
});

export default function Home() {
  const liveFn = useServerFn(fetchLiveAir);
  const geoFn = useServerFn(fetchAirByCoords);
  const planFn = useServerFn(generateAirPlan);

  const [theme, setTheme] = useState("light");
  const [transition, setTransition] = useState(null);
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const timers = useRef([]);
  const lastLookup = useRef({ term: "New Delhi", country: "India" });
  const lastCoords = useRef(null);

  const [query, setQuery] = useState("India");
  const [error, setError] = useState("");
  const [stateNote, setStateNote] = useState("");
  const [place, setPlace] = useState(DEFAULT_PLACE);
  const [label, setLabel] = useState(DEFAULT_PLACE.name);
  const [override, setOverride] = useState(null);

  const [live, setLive] = useState(null);
  const [liveState, setLiveState] = useState("idle");

  const [step, setStep] = useState(1);
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [plan, setPlan] = useState(null);
  const [planSource, setPlanSource] = useState("");
  const [planLoading, setPlanLoading] = useState(false);

  useEffect(() => {
    setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
    try {
      setTutorialOpen(window.localStorage.getItem(TUTORIAL_KEY) !== "1");
    } catch {
      setTutorialOpen(true);
    }
    return () => timers.current.forEach((id) => window.clearTimeout(id));
  }, []);

  // Show the visitor their own air on arrival; if location is refused, the default place stays.
  useEffect(() => {
    let cancelled = false;

    // A remembered place wins over auto-detection: it is the one they asked for last time.
    const remembered = readStoredPlace();
    if (remembered) {
      commitPlace(remembered.term);
      return () => {
        cancelled = true;
      };
    }

    let applied = false;

    const applyCoords = async (lat, lon) => {
      try {
        const result = await geoFn({ data: { lat, lon } });
        if (cancelled || !result?.ok) return;
        applied = true;
        lastCoords.current = { lat, lon };

        const annual = countryByName(result.place.country);
        const city = result.place.name || result.place.admin1 || annual?.name || "Your area";

        setLive(result);
        setLiveState("ok");
        setPlace(annual || null);
        setLabel(result.place.country ? `${city}, ${result.place.country}` : city);
        setQuery(city);
        setStateNote(
          "Located automatically. The headline AQI is the live modelled reading for your area; the annual figure and world rank are the country-level IQAir 2025 snapshot.",
        );
      } catch {
        // keep the default place
      }
    };

    // A coarse network lookup stands in when device location is blocked or refused.
    const fromNetwork = async () => {
      try {
        const response = await fetch("https://get.geojs.io/v1/ip/geo.json");
        if (!response.ok) return;
        const geo = await response.json();
        const lat = Number(geo.latitude);
        const lon = Number(geo.longitude);
        if (Number.isFinite(lat) && Number.isFinite(lon)) await applyCoords(lat, lon);
      } catch {
        // no location available
      }
    };

    // With no location at all, still show a real live reading for the default place
    // instead of the country's annual average.
    const fromDefault = async () => {
      try {
        const result = await liveFn({ data: { query: "New Delhi", country: "India" } });
        if (cancelled || applied || !result?.ok) return;
        setLive(result);
        setLiveState("ok");
      } catch {
        // the annual snapshot stays
      }
    };

    const locate = async () => {
      await fromNetwork();
      if (!applied) await fromDefault();
    };

    if (typeof navigator !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => applyCoords(position.coords.latitude, position.coords.longitude),
        locate,
        { enableHighAccuracy: false, timeout: 8000, maximumAge: 600000 },
      );
    } else {
      locate();
    }

    return () => {
      cancelled = true;
    };
  }, [geoFn, liveFn]);

  const toggleTheme = () => {
    if (transition) return;
    const next = theme === "dark" ? "light" : "dark";
    setTransition(next === "dark" ? "nightfall" : "sunrise");
    timers.current.push(
      window.setTimeout(() => {
        setTheme(next);
        document.documentElement.classList.toggle("dark", next === "dark");
      }, 1000),
    );
    timers.current.push(window.setTimeout(() => setTransition(null), 2300));
  };

  const annualAqi = place ? pm25ToAqi(place.pm25) : null;
  const activeAqi = override ?? live?.aqi ?? annualAqi ?? 100;
  const band = bandFor(activeAqi);
  const totals = useMemo(() => computeTotals(profile, activeAqi), [profile, activeAqi]);

  const runLookup = async (term, annualEntry, country) => {
    lastLookup.current = { term, country };
    lastCoords.current = null;
    setLiveState("loading");
    setLive(null);
    try {
      const result = await liveFn({ data: { query: term, country } });
      if (!result?.ok) {
        if (result?.reason === "no-place") {
          setError(`We couldn't find "${term}". Try a city or a country name.`);
        }
        setLiveState("failed");
        return;
      }

      // The live reading belongs to the place that was typed, so it stays the
      // headline figure even when the annual snapshot is country-level.
      setLive(result);
      setLiveState("ok");

      // Only let the live lookup rename the card when the dataset had nothing.
      if (!annualEntry) {
        const annual = countryByName(result.place.country);
        if (annual) setPlace(annual);
        const placeName = result.place.name || annual?.name || term;
        setLabel(result.place.country ? `${placeName}, ${result.place.country}` : placeName);
      }
    } catch {
      setLiveState("failed");
    }
  };

  // Pull the latest reading again for whatever is on screen: the visitor's own
  // coordinates when those were used, otherwise the place they searched.
  const refreshLive = async () => {
    setLiveState("loading");
    try {
      const result = lastCoords.current
        ? await geoFn({ data: { ...lastCoords.current } })
        : await liveFn({ data: { ...lastLookup.current } });
      if (!result?.ok) {
        setLiveState("failed");
        return;
      }
      setLive(result);
      setLiveState("ok");
    } catch {
      setLiveState("failed");
    }
  };

  const refreshRef = useRef(refreshLive);
  useEffect(() => {
    refreshRef.current = refreshLive;
  });

  // Keep the reading current on its own: the provider refreshes hourly, so re-pull every five minutes.
  useEffect(() => {
    if (liveState !== "ok") return undefined;
    const id = window.setInterval(() => {
      refreshRef.current?.();
    }, 5 * 60 * 1000);
    return () => window.clearInterval(id);
  }, [liveState]);

  const commitPlace = (term) => {
    const hit = findCountry(term);
    setError("");
    setOverride(null);
    setPlan(null);
    setPlanSource("");
    setStep(1);
    setQuery(term);
    rememberPlace(term);

    if (hit) {
      setPlace(hit.entry);
      setLabel(hit.via === "us-state" ? hit.state : hit.entry.name);
      setStateNote(
        hit.via === "us-state"
          ? `${hit.state} resolves to the USA national figure — the IQAir report does not publish state-level annual averages.`
          : "",
      );
    } else {
      setPlace(null);
      setLabel(term);
      setStateNote("");
    }

    runLookup(
      term,
      hit ? hit.entry : null,
      hit && hit.via !== "us-state" ? hit.entry.name : undefined,
    );
  };

  const onSubmit = (event) => {
    event.preventDefault();
    const term = query.trim();
    if (!term) {
      setError("Type a country or city to begin.");
      return;
    }
    commitPlace(term);
  };

  const onCreate = async () => {
    setPlanLoading(true);
    const payload = {
      place: label || place?.name || "your city",
      country: live?.place?.country || "",
      aqi: activeAqi,
      pm25: place ? place.pm25 : null,
      livePm25: live?.pm25 ?? null,
      rank: place?.rank ?? null,
      localDate: new Date().toISOString().slice(0, 10),
      groups: profile.groups,
      people: profile.people || [],
      commute: profile.commute,
      cooking: profile.cooking,
    };

    let next = null;
    let source = "rules";
    try {
      const result = await planFn({ data: payload });
      if (result?.ok && result.plan) {
        next = result.plan;
        source = "ai";
      }
    } catch {
      next = null;
    }

    if (!next) next = buildFallbackPlan(payload);

    setPlan(next);
    setPlanSource(source);
    setPlanLoading(false);
    window.requestAnimationFrame(() => {
      document.getElementById("plan")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  // Once the tour is finished or skipped it stays closed on later visits.
  const closeTutorial = () => {
    setTutorialOpen(false);
    try {
      window.localStorage.setItem(TUTORIAL_KEY, "1");
    } catch {
      // storage unavailable: it simply shows again next visit
    }
  };

  return (
    <div className="air-root relative min-h-screen">
      <Sky paused={Boolean(transition)} />

      <div className="relative z-10">
        <Nav
          theme={theme}
          onToggleTheme={toggleTheme}
          onTutorial={() => setTutorialOpen(true)}
          busy={Boolean(transition)}
        />

        <main id="top">
          <section className="mx-auto max-w-6xl px-4 pb-6 pt-8 sm:pt-14">
            <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
              <div className="lg:col-span-7">
                <HeroIntro
                  query={query}
                  onQuery={(value) => {
                    setQuery(value);
                    setError("");
                  }}
                  onSubmit={onSubmit}
                  onPick={commitPlace}
                  popular={POPULAR}
                  suggestions={SUGGESTIONS}
                  error={error}
                />
              </div>
              <div className="lg:col-span-5">
                <AirCard
                  label={label}
                  place={place}
                  activeAqi={activeAqi}
                  band={band}
                  override={override}
                  onOverride={setOverride}
                  live={live}
                  liveState={liveState}
                  onRefresh={refreshLive}
                />
              </div>
            </div>

            <div className="mt-4">
              <Outlook outlook={live?.outlook} liveState={liveState} label={label} />
            </div>
          </section>

          <Flow
            step={step}
            onStep={setStep}
            label={label}
            activeAqi={activeAqi}
            band={band}
            place={place}
            profile={profile}
            onProfile={setProfile}
            onCreate={onCreate}
            loading={planLoading}
          />

          {plan || planLoading ? (
            <section id="plan" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-8" aria-labelledby="plan-title">
              <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--ink-mute)]">
                    Your plan
                  </p>
                  <h2 id="plan-title" className="font-display text-[2rem] font-semibold leading-tight text-[var(--ink)] sm:text-[2.4rem]">
                    Built for {label}
                  </h2>
                  <p className="mt-1 text-[13px] text-[var(--ink-mute)]">
                    {planSource === "ai"
                      ? "Written for your household by AirWise AI."
                      : "Built from our rule set — the AI writer was unavailable."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onCreate}
                  disabled={planLoading}
                  className="air-btn-ghost air-focus flex h-12 items-center gap-2 px-4 text-[14px]"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  Regenerate
                </button>
              </div>

              <Totals totals={totals} />

              <div className="mt-4">
                {planLoading ? (
                  <div className="grid gap-4 lg:grid-cols-2" aria-busy="true" aria-live="polite">
                    <span className="sr-only">Writing your plan…</span>
                    {[0, 1, 2, 3].map((item) => (
                      <div key={item} className="air-glass p-6">
                        <div className="air-skeleton h-4 w-40" />
                        <div className="mt-5 space-y-3">
                          <div className="air-skeleton h-3 w-full" />
                          <div className="air-skeleton h-3 w-5/6" />
                          <div className="air-skeleton h-3 w-2/3" />
                        </div>
                        <div className="mt-5 flex gap-2">
                          <div className="air-skeleton h-6 w-28" />
                          <div className="air-skeleton h-6 w-16" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <>
                    <ResultCards plan={plan} />
                    <ShareCard label={label} activeAqi={activeAqi} band={band} plan={plan} />
                  </>
                )}
              </div>
            </section>
          ) : null}

          <section className="mx-auto max-w-6xl px-4 pb-4">
            <div className="grid gap-4 lg:grid-cols-2">
              <PlaceFacts
                place={place}
                annualAqi={annualAqi}
                label={label}
                stateNote={stateNote}
                sourceNote={
                  liveState === "ok" && live
                    ? `Live reading for ${live.place.name}${live.approx ? ` (nearest provider point${live.source?.distanceKm ? ` ~${live.source.distanceKm} km away` : ""})` : ""} is modelled from Open-Meteo / Copernicus CAMS and may differ from ground sensors. The annual figure above is the IQAir 2025 snapshot for ${place ? place.name : label}.`
                    : undefined
                }
              />
              <BestHours aqi={activeAqi} />
            </div>
          </section>

          <Learn />
        </main>

        <SiteFooter />
      </div>

      <ThemeTransition mode={transition} />
      {tutorialOpen ? <Tutorial onClose={closeTutorial} /> : null}
    </div>
  );
}