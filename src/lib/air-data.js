// IQAir 2025 World Air Quality Report — annual mean PM2.5 (µg/m³), all 143
// countries and territories in published rank order.
const RAW =
  "Pakistan|67.3;Bangladesh|66.1;Tajikistan|57.3;Chad|53.6;Democratic Republic of the Congo|50.2;India|48.9;Kuwait|45.7;Uganda|43.0;Egypt|40.6;Uzbekistan|38.1;Iraq|38.1;Nepal|37.4;United Arab Emirates|36.4;Bahrain|35.9;Rwanda|34.5;Qatar|33.9;Indonesia|30.0;Vietnam|29.7;Kyrgyzstan|29.7;China|29.6;Saudi Arabia|28.9;Iran|28.1;Gambia|27.7;Armenia|26.9;Libya|24.4;Myanmar|23.5;Bosnia Herzegovina|23.4;Nigeria|23.4;Kazakhstan|23.4;Laos|22.6;Ethiopia|22.4;Senegal|21.8;Ghana|21.3;North Macedonia|21.2;Cameroon|21.0;Syria|20.5;Guinea|20.0;Serbia|19.8;Turkey|19.2;Peru|19.1;Philippines|19.0;Sri Lanka|18.9;Eswatini|18.9;Djibouti|18.8;Zimbabwe|18.4;Cambodia|18.1;Mongolia|17.8;Thailand|17.8;Zambia|17.6;Mexico|17.6;Tanzania|17.5;Palestine|17.4;Macao SAR|17.2;Chile|17.2;South Korea|17.1;Georgia|16.9;Israel|16.6;Montenegro|16.5;Azerbaijan|16.4;Malaysia|16.0;Ivory Coast|15.8;Moldova|15.7;Hong Kong SAR|15.7;South Africa|15.5;Romania|15.4;Poland|15.4;Greece|14.9;Jordan|14.8;Benin|14.4;Madagascar|14.0;Kenya|13.5;Croatia|13.4;Italy|13.3;Taiwan|13.3;Guyana|13.2;Guatemala|13.0;Czech Republic|13.0;Slovakia|12.7;Bulgaria|12.7;Hungary|12.7;Albania|12.6;Algeria|12.5;Slovenia|12.4;Singapore|11.9;Cyprus|11.8;Kosovo|11.5;Uruguay|11.5;Colombia|11.1;Lithuania|10.5;Latvia|10.5;Austria|10.4;Paraguay|10.4;Brazil|10.0;Japan|9.8;Ukraine|9.8;Netherlands|9.7;San Marino|9.7;Switzerland|9.7;Russia|9.6;France|9.6;Morocco|9.6;Germany|9.4;Belgium|9.3;Suriname|9.2;Spain|9.1;Malta|8.9;El Salvador|8.9;Nicaragua|8.8;Maldives|8.8;United Kingdom|8.7;Gabon|8.3;Denmark|8.2;Anguilla|8.0;Portugal|7.9;Argentina|7.7;Luxembourg|7.4;Canada|7.4;Cayman Islands|7.4;Ecuador|7.3;USA|7.3;Canary Islands|7.2;Ireland|6.8;Bolivia|6.4;Honduras|6.3;Norway|6.2;Costa Rica|6.1;Trinidad and Tobago|5.5;Sweden|5.5;Finland|5.2;New Zealand|5.1;Estonia|4.9;Panama|4.8;Grenada|4.7;Australia|4.4;Andorra|4.3;Reunion|4.3;Bermuda|3.8;Iceland|3.7;New Caledonia|3.6;Barbados|2.6;U.S. Virgin Islands|2.5;Puerto Rico|2.4;French Polynesia|1.8";

export const COUNTRIES = RAW.split(";").map((row, index) => {
  const [name, pm] = row.split("|");
  return { name, pm25: Number(pm), rank: index + 1 };
});

export const TOTAL_RANKED = COUNTRIES.length;

export function norm(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

const COUNTRY_INDEX = {};
for (const country of COUNTRIES) COUNTRY_INDEX[norm(country.name)] = country;

const ALIASES = {
  uk: "United Kingdom",
  "u k": "United Kingdom",
  britain: "United Kingdom",
  "great britain": "United Kingdom",
  england: "United Kingdom",
  scotland: "United Kingdom",
  wales: "United Kingdom",
  "northern ireland": "United Kingdom",
  uae: "United Arab Emirates",
  emirates: "United Arab Emirates",
  usa: "USA",
  us: "USA",
  "u s": "USA",
  "u s a": "USA",
  america: "USA",
  "united states": "USA",
  "united states of america": "USA",
  korea: "South Korea",
  "republic of korea": "South Korea",
  czechia: "Czech Republic",
  czech: "Czech Republic",
  congo: "Democratic Republic of the Congo",
  drc: "Democratic Republic of the Congo",
  "dr congo": "Democratic Republic of the Congo",
  "democratic republic of congo": "Democratic Republic of the Congo",
  "congo kinshasa": "Democratic Republic of the Congo",
  bosnia: "Bosnia Herzegovina",
  "bosnia and herzegovina": "Bosnia Herzegovina",
  reunion: "Reunion",
  "ivory coast": "Ivory Coast",
  "cote d ivoire": "Ivory Coast",
  "hong kong": "Hong Kong SAR",
  macau: "Macao SAR",
  macao: "Macao SAR",
  "chinese taipei": "Taiwan",
  turkiye: "Turkey",
  türkiye: "Turkey",
  "russian federation": "Russia",
  "viet nam": "Vietnam",
  "syrian arab republic": "Syria",
  lao: "Laos",
  "lao pdr": "Laos",
  holland: "Netherlands",
  swaziland: "Eswatini",
  burma: "Myanmar",
  "islamic republic of iran": "Iran",
  "us virgin islands": "U.S. Virgin Islands",
  "virgin islands": "U.S. Virgin Islands",
  "canary islands": "Canary Islands",
  canarias: "Canary Islands",
  "new caledonia": "New Caledonia",
  "french polynesia": "French Polynesia",
  "puerto rico": "Puerto Rico",
  kosovo: "Kosovo",
  palestine: "Palestine",
  "west bank": "Palestine",
  gaza: "Palestine",
};

export const US_STATES = [
  "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut",
  "Delaware", "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa",
  "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan",
  "Minnesota", "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire",
  "New Jersey", "New Mexico", "New York", "North Carolina", "North Dakota", "Ohio",
  "Oklahoma", "Oregon", "Pennsylvania", "Rhode Island", "South Carolina", "South Dakota",
  "Tennessee", "Texas", "Utah", "Vermont", "Virginia", "Washington", "West Virginia",
  "Wisconsin", "Wyoming",
];

const STATE_INDEX = {};
for (const state of US_STATES) STATE_INDEX[norm(state)] = state;

const SORTED_NAMES = COUNTRIES.map((c) => norm(c.name));

// Resolve a free-text place to a dataset row. Case-insensitive, alias aware and
// tolerant of partial names ("indi" -> India).
export function findCountry(query) {
  const q = norm(query);
  if (!q) return null;

  if (COUNTRY_INDEX[q]) return { entry: COUNTRY_INDEX[q], via: "name" };

  if (ALIASES[q] && COUNTRY_INDEX[norm(ALIASES[q])]) {
    return { entry: COUNTRY_INDEX[norm(ALIASES[q])], via: "alias" };
  }

  if (STATE_INDEX[q]) {
    return { entry: COUNTRY_INDEX.usa, via: "us-state", state: STATE_INDEX[q] };
  }

  const startsWith = COUNTRIES.find((c) => norm(c.name).startsWith(q));
  if (startsWith) return { entry: startsWith, via: "partial" };

  const contains = COUNTRIES.find((c) => norm(c.name).includes(q));
  if (contains) return { entry: contains, via: "partial" };

  const aliasKey = Object.keys(ALIASES).find((a) => a.startsWith(q));
  if (aliasKey) {
    const entry = COUNTRY_INDEX[norm(ALIASES[aliasKey])];
    if (entry) return { entry, via: "alias-partial" };
  }

  const stateStart = US_STATES.find((s) => norm(s).startsWith(q));
  if (stateStart) {
    return { entry: COUNTRY_INDEX.usa, via: "us-state", state: stateStart };
  }

  return null;
}

// Match a country name returned by geocoding (e.g. "India") to a dataset row.
export function countryByName(name) {
  if (!name) return null;
  const q = norm(name);
  if (COUNTRY_INDEX[q]) return COUNTRY_INDEX[q];
  const hit = findCountry(name);
  return hit ? hit.entry : null;
}

export const SUGGESTIONS = Array.from(
  new Set([
    ...COUNTRIES.map((c) => c.name),
    ...US_STATES,
    "UK",
    "UAE",
    "USA",
    "South Korea",
    "Czechia",
    "Congo",
    "Bosnia",
    "Reunion",
  ]),
);

export const POPULAR = ["India", "USA", "China", "United Kingdom", "UAE", "Pakistan"];