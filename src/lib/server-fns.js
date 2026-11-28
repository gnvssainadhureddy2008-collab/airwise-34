import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { bandFor } from "@/lib/aqi";
import { capitalFor } from "@/lib/capitals";

const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const AIR_URL = "https://air-quality-api.open-meteo.com/v1/air-quality";
const TIMEOUT_MS = 7000;

async function fetchJson(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// The provider's model grid can leave a point without a value (coastlines, remote
// terrain). Step to the nearest modelled cell and keep the provider's real reading
// rather than dropping to the annual snapshot.
const NEARBY_OFFSETS = [
  { lat: 0.12, lon: 0 },
  { lat: -0.12, lon: 0 },
  { lat: 0, lon: 0.12 },
  { lat: 0, lon: -0.12 },
  { lat: 0.25, lon: 0.25 },
  { lat: -0.25, lon: 0.25 },
  { lat: 0.25, lon: -0.25 },
  { lat: -0.25, lon: -0.25 },
];

function haversineKm(aLat, aLon, bLat, bLon) {
  const toRad = (value) => (value * Math.PI) / 180;
  const dLat = toRad(bLat - aLat);
  const dLon = toRad(bLon - aLon);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
}

// The provider's next 24 hourly values, starting at the hour after the current one.
function buildOutlook(hourly, currentTime) {
  const times = Array.isArray(hourly?.time) ? hourly.time : [];
  const values = Array.isArray(hourly?.us_aqi) ? hourly.us_aqi : [];
  const start = times.findIndex((stamp) => stamp >= (currentTime || ""));
  if (start === -1) return [];

  const outlook = [];
  for (let i = start; i < times.length && outlook.length < 24; i += 1) {
    if (typeof values[i] === "number") {
      outlook.push({ time: times[i], aqi: Math.round(values[i]) });
    }
  }
  return outlook;
}

async function readAir(lat, lon) {
  const air = await fetchJson(
    `${AIR_URL}?latitude=${lat}&longitude=${lon}&current=us_aqi,european_aqi,pm2_5&hourly=us_aqi&forecast_days=2&timezone=auto`,
  );
  const current = air?.current;
  if (!current || typeof current.us_aqi !== "number") return null;
  return {
    current,
    timezone: air?.timezone || "",
    outlook: buildOutlook(air?.hourly, current.time),
  };
}

// Exact point first; only if the provider has nothing there, the closest modelled
// cell, reported with its distance and the place it sits on.
async function readAirNearby(lat, lon) {
  const exact = await readAir(lat, lon);
  if (exact) return { ...exact, approx: false, distanceKm: 0, sourceName: "" };

  for (const step of NEARBY_OFFSETS) {
    const spot = await readAir(lat + step.lat, lon + step.lon);
    if (!spot) continue;
    const geo = await fetchJson(
      `${REVERSE_URL}?latitude=${lat + step.lat}&longitude=${lon + step.lon}&localityLanguage=en`,
    );
    return {
      ...spot,
      approx: true,
      distanceKm: Math.round(haversineKm(lat, lon, lat + step.lat, lon + step.lon)),
      sourceName: geo?.city || geo?.locality || geo?.principalSubdivision || "",
    };
  }

  return null;
}

// Geocoding returns several places for one name; take the most populated exact
// match so "Springfield" or "Mumbai" lands on the real city, not a village.
async function geocodeBest(term) {
  const geo = await fetchJson(
    `${GEO_URL}?name=${encodeURIComponent(term)}&count=10&language=en&format=json`,
  );
  const results = Array.isArray(geo?.results) ? geo.results : [];
  if (results.length === 0) return null;
  const key = term.trim().toLowerCase();
  const exact = results.filter((item) => String(item.name || "").toLowerCase() === key);
  const pool = exact.length ? exact : results;
  return pool.reduce(
    (best, item) => ((item.population || 0) > (best.population || 0) ? item : best),
    pool[0],
  );
}

// Live reading: for a country, read its capital; for a place, prefer its capital city.
export const fetchLiveAir = createServerFn({ method: "POST" })
  .validator(
    z.object({
      query: z.string().trim().min(1).max(80),
      country: z.string().trim().max(80).optional(),
    }),
  )
  .handler(async ({ data }) => {
    const capital = data.country ? capitalFor(data.country) : null;
    let target = null;
    let scope = "place";

    if (capital) {
      const byCode = await fetchJson(
        `${GEO_URL}?name=${encodeURIComponent(capital.capital)}&count=1&countryCode=${capital.code}&language=en&format=json`,
      );
      target = Array.isArray(byCode?.results) ? byCode.results[0] : null;

      if (!target) {
        const byName = await fetchJson(
          `${GEO_URL}?name=${encodeURIComponent(capital.capital)}&count=10&language=en&format=json`,
        );
        target = (byName?.results || []).find((item) => item.country_code === capital.code) || null;
      }

      if (target) scope = "capital";
    }

    // "Mumbai, India" → "Mumbai"; "Andheri West" → "Andheri": widen the search
    // only until a real place is found, so the reading always matches what was typed.
    if (!target) {
      const candidates = [data.query, data.query.split(",")[0], data.query.split(/[\s,]+/)[0]]
        .map((item) => item.trim())
        .filter((item, index, list) => item && list.indexOf(item) === index);

      for (const term of candidates) {
        target = await geocodeBest(term);
        if (target) break;
      }
      if (!target) return { ok: false, reason: "no-place" };
    }

    const reading = await readAirNearby(target.latitude, target.longitude);
    const placeName = scope === "capital" ? capital.capital : target.name || "";

    if (!reading) {
      return {
        ok: false,
        reason: "no-reading",
        place: { name: placeName, country: data.country || target.country || "" },
      };
    }

    const { current } = reading;

    return {
      ok: true,
      scope,
      approx: reading.approx,
      source: reading.approx
        ? { name: reading.sourceName, distanceKm: reading.distanceKm }
        : null,
      place: {
        name: placeName,
        country: scope === "capital" ? data.country : target.country || "",
        admin1: scope === "capital" ? "" : target.admin1 || "",
      },
      aqi: Math.round(current.us_aqi),
      europeanAqi:
        typeof current.european_aqi === "number" ? Math.round(current.european_aqi) : null,
      pm25: typeof current.pm2_5 === "number" ? Number(current.pm2_5.toFixed(1)) : null,
      time: current.time || "",
      timezone: reading.timezone,
      outlook: reading.outlook,
    };
  });

const REVERSE_URL = "https://api.bigdatacloud.net/data/reverse-geocode-client";

// Live reading for the visitor's own coordinates, named by reverse geocoding.
export const fetchAirByCoords = createServerFn({ method: "POST" })
  .validator(z.object({ lat: z.number().min(-90).max(90), lon: z.number().min(-180).max(180) }))
  .handler(async ({ data }) => {
    const [reading, geo] = await Promise.all([
      readAirNearby(data.lat, data.lon),
      fetchJson(`${REVERSE_URL}?latitude=${data.lat}&longitude=${data.lon}&localityLanguage=en`),
    ]);

    if (!reading) return { ok: false, reason: "no-reading" };

    const { current } = reading;

    return {
      ok: true,
      approx: reading.approx,
      source: reading.approx
        ? { name: reading.sourceName, distanceKm: reading.distanceKm }
        : null,
      place: {
        name: geo?.city || geo?.locality || geo?.principalSubdivision || "",
        country: geo?.countryName || "",
        admin1: geo?.principalSubdivision || "",
      },
      aqi: Math.round(current.us_aqi),
      pm25: typeof current.pm2_5 === "number" ? Number(current.pm2_5.toFixed(1)) : null,
      time: current.time || "",
      timezone: reading.timezone,
      outlook: reading.outlook,
    };
  });

const ITEM_SCHEMA = {
  type: "object",
  properties: {
    tip: { type: "string" },
    impact: { type: "string" },
    why: { type: "string" },
  },
  required: ["tip", "impact", "why"],
  additionalProperties: false,
};

const PLAN_SCHEMA = {
  type: "object",
  properties: {
    routine: { type: "array", items: ITEM_SCHEMA },
    indoor: { type: "array", items: ITEM_SCHEMA },
    swaps: { type: "array", items: ITEM_SCHEMA },
    alerts: { type: "array", items: ITEM_SCHEMA },
  },
  required: ["routine", "indoor", "swaps", "alerts"],
  additionalProperties: false,
};

const GROUP_LABEL = {
  kids: "children under 12",
  elders: "adults over 65",
  asthma: "someone with asthma or allergies",
  pets: "pets",
};

const COMMUTE_LABEL = {
  walk: "walks",
  cycle: "cycles",
  bus: "takes the bus or metro",
  car: "drives a car",
  "two-wheeler": "rides a two-wheeler",
  wfh: "works from home",
};

const COOKING_LABEL = {
  gas: "piped or LPG gas",
  electric: "electric or induction",
  wood: "firewood or biomass",
  kerosene: "kerosene",
};

function validPlan(plan) {
  if (!plan || typeof plan !== "object") return false;
  return ["routine", "indoor", "swaps", "alerts"].every((key) => {
    const list = plan[key];
    return (
      Array.isArray(list) &&
      list.length >= 1 &&
      list.every(
        (item) =>
          item &&
          typeof item.tip === "string" &&
          typeof item.impact === "string" &&
          typeof item.why === "string",
      )
    );
  });
}

export const generateAirPlan = createServerFn({ method: "POST" })
  .validator(
    z.object({
      place: z.string().trim().min(1).max(80),
      country: z.string().trim().max(80).optional(),
      aqi: z.number().min(0).max(600),
      pm25: z.number().min(0).max(600).nullable().optional(),
      livePm25: z.number().min(0).max(600).nullable().optional(),
      rank: z.number().int().min(1).max(200).nullable().optional(),
      localDate: z.string().max(20).optional(),
      groups: z.array(z.enum(["kids", "elders", "asthma", "pets"])).max(4),
      people: z.array(z.string().trim().min(1).max(40)).max(6).optional(),
      commute: z.enum(["walk", "cycle", "bus", "car", "two-wheeler", "wfh"]),
      cooking: z.enum(["gas", "electric", "wood", "kerosene"]),
    }),
  )
  .handler(async ({ data, context }) => {
    const household =
      [
        data.groups.length ? data.groups.map((g) => GROUP_LABEL[g]).join(", ") : "",
        (data.people || []).length ? `also at home: ${data.people.join(", ")}` : "",
      ]
        .filter(Boolean)
        .join("; ") || "no one in a listed vulnerable group";

    const band = bandFor(data.aqi);
    const placeLine = `${data.place}${data.country ? `, ${data.country}` : ""}`;
    const annualLine =
      data.pm25 == null
        ? "not published for this country"
        : `${data.pm25} µg/m³${data.rank ? `, ranked #${data.rank} of 143 countries` : ""}`;

    const prompt = `You are AirWise, an air-quality planner for families living through severe winter smog and urban air pollution.

THEIR SITUATION
- Place: ${placeLine}
- Date there: ${data.localDate || "today"}
- Live US AQI: ${data.aqi} (${band.label})
- Live PM2.5 now: ${data.livePm25 == null ? "not available" : `${data.livePm25} µg/m³`}
- Country annual mean PM2.5: ${annualLine} (WHO annual guideline is 5 µg/m³)
- Household: ${household}
- How they get around: ${COMMUTE_LABEL[data.commute]}
- What they cook on: ${COOKING_LABEL[data.cooking]}

TASK
Write a practical, personalised plan they can start today. Return exactly four arrays: routine (today's outdoor timing and activity), indoor (indoor air quality actions for their home), swaps (lower-emission substitutions that fit their commute and cooking fuel), alerts (family-specific safety steps for the people and pets listed).

MAKE IT THEIRS
- Ground every tip in this place on this date. Use what the season and the hour actually do to air in ${data.place}: winter inversions and stubble-burning weeks, monsoon washout, summer ozone, coastal breeze, dust storms, high-altitude thin air, festival fireworks. Name the place or the local condition where it helps.
- Tie each tip to what they actually do: the vehicle they ride in, the fuel they cook on, the people and pets in the home. Driving means the cabin; firewood means the kitchen; children mean the school run.
- No tip may read the same for another city or another household. Drop anything generic and replace it with the concrete local version.

RULES
- Exactly 3 items per array.
- "tip": one imperative sentence, specific and doable today, maximum 130 characters.
- "impact": a short quantified badge, maximum 26 characters. Use a percentage of PM2.5 or exposure reduction (for example "-25% PM2.5 exposure"), kilograms of CO2 per week, or money per month. Keep it plausible and never exaggerate.
- "why": the mechanism in one or two plain sentences, maximum 210 characters. No jargon without explanation.
- No medical diagnosis, no medicine, no brand names, no fear-mongering. Say "talk to their clinician" only where it is genuinely needed.
- If the AQI is high, favour indoor actions; if it is low, favour ventilation and outdoor time.
- Write in plain, warm English for a non-technical family.`;

    try {
      const plan = await context.getBase44().asServiceRole.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: PLAN_SCHEMA,
      });
      if (!validPlan(plan)) return { ok: false };
      const trim = (list) => list.slice(0, 3);
      return {
        ok: true,
        plan: {
          routine: trim(plan.routine),
          indoor: trim(plan.indoor),
          swaps: trim(plan.swaps),
          alerts: trim(plan.alerts),
        },
      };
    } catch {
      return { ok: false };
    }
  });