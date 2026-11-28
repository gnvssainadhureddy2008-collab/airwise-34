// US EPA PM2.5 -> AQI conversion, bands and small formatters.

const BREAKPOINTS = [
  { cLow: 0.0, cHigh: 9.0, iLow: 0, iHigh: 50 },
  { cLow: 9.1, cHigh: 35.4, iLow: 51, iHigh: 100 },
  { cLow: 35.5, cHigh: 55.4, iLow: 101, iHigh: 150 },
  { cLow: 55.5, cHigh: 125.4, iLow: 151, iHigh: 200 },
  { cLow: 125.5, cHigh: 225.4, iLow: 201, iHigh: 300 },
  { cLow: 225.5, cHigh: 500.0, iLow: 301, iHigh: 500 },
];

export const WHO_GUIDELINE = 5;

export function pm25ToAqi(pm25) {
  const c = Number(pm25);
  if (!Number.isFinite(c) || c <= 0) return 0;
  const clamped = Math.min(c, 500);
  for (const bp of BREAKPOINTS) {
    if (clamped <= bp.cHigh) {
      const span = bp.cHigh - bp.cLow;
      const aqi = ((bp.iHigh - bp.iLow) / span) * (clamped - bp.cLow) + bp.iLow;
      return Math.max(0, Math.round(aqi));
    }
  }
  return 500;
}

export const BANDS = [
  {
    max: 50,
    label: "Good",
    color: "#0d9488",
    short: "Clean air",
    advice: "Outdoor time is fine for everyone. Keep windows open for a cross-breeze.",
  },
  {
    max: 100,
    label: "Moderate",
    color: "#d97706",
    short: "Acceptable",
    advice: "Unusually sensitive people should watch for coughing or eye irritation.",
  },
  {
    max: 150,
    label: "Unhealthy for sensitive groups",
    color: "#ea580c",
    short: "Sensitive groups",
    advice: "Children, elders and anyone with asthma should keep outdoor exertion short.",
  },
  {
    max: 200,
    label: "Unhealthy",
    color: "#dc2626",
    short: "Unhealthy",
    advice: "Everyone should cut back on outdoor exercise. Seal windows and run a purifier.",
  },
  {
    max: 300,
    label: "Very unhealthy",
    color: "#9333ea",
    short: "Very unhealthy",
    advice: "Stay indoors where you can. Schools and outdoor work should pause.",
  },
  {
    max: 500,
    label: "Hazardous",
    color: "#9f1239",
    short: "Hazardous",
    advice: "Avoid outdoor activity entirely. Use a well-fitted N95 if you must go out.",
  },
];

export function bandFor(aqi) {
  const value = Number(aqi) || 0;
  for (const band of BANDS) {
    if (value <= band.max) return band;
  }
  return BANDS[BANDS.length - 1];
}

export function whoMultiple(pm25) {
  const value = Number(pm25);
  if (!Number.isFinite(value) || value <= 0) return 0;
  return value / WHO_GUIDELINE;
}

export function whoText(pm25) {
  const multiple = whoMultiple(pm25);
  if (multiple <= 1) return "Meets the WHO guideline";
  return `${multiple.toFixed(1)}× the WHO guideline`;
}

export function formatPm(pm25) {
  const value = Number(pm25);
  if (!Number.isFinite(value)) return "—";
  return value.toFixed(1);
}

export function clampAqi(value) {
  return Math.max(10, Math.min(500, Math.round(Number(value) || 0)));
}