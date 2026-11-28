// Rule-based plan used when the model is unavailable. Same shape as the AI plan.

const COMMUTE_TEXT = {
  walk: "walking",
  cycle: "cycling",
  bus: "the bus or metro",
  car: "driving",
  "two-wheeler": "a two-wheeler",
  wfh: "working from home",
};

const COOKING_TEXT = {
  gas: "gas",
  electric: "electric",
  wood: "firewood",
  kerosene: "kerosene",
};

function windowTip(aqi) {
  if (aqi > 150) {
    return {
      tip: "Move every outdoor errand into the 13:00–16:00 window and keep them under 30 minutes.",
      impact: "−28% PM2.5 exposure",
      why: "The boundary layer lifts in the afternoon, so the same street air carries roughly a third less PM2.5 than at 7am.",
    };
  }
  if (aqi > 75) {
    return {
      tip: "Push the morning walk to after 09:00 and keep it to the quieter side streets.",
      impact: "−18% PM2.5 exposure",
      why: "Pre-dawn inversions trap traffic and cooking smoke near the ground; the air clears as the surface warms.",
    };
  }
  return {
    tip: "Use the early morning for exercise and open windows for 20 minutes to flush the rooms.",
    impact: "−10% PM2.5 exposure",
    why: "On cleaner days, moving exertion into the coolest hours and ventilating early keeps indoor build-up low.",
  };
}

function commuteTip(commute) {
  if (commute === "car") {
    return {
      tip: "Switch two car days a week to the bus or metro, and keep the cabin on recirculate in traffic.",
      impact: "12 kg CO2 / week",
      why: "A shared vehicle moves the same person with a fraction of the fuel, and recirculation cuts in-cabin PM2.5 by around half.",
    };
  }
  if (commute === "two-wheeler") {
    return {
      tip: "Wear a well-fitted N95 on the two-wheeler and merge errands into one trip.",
      impact: "−35% inhaled dose",
      why: "Riders sit at the height of exhaust plumes; a sealed N95 plus fewer cold starts cuts both dose and fuel.",
    };
  }
  if (commute === "bus") {
    return {
      tip: "Board one stop earlier and stand away from the kerb while you wait.",
      impact: "−15% PM2.5 exposure",
      why: "Concentrations fall sharply within a few metres of the road edge, where idling engines concentrate emissions.",
    };
  }
  if (commute === "wfh") {
    return {
      tip: "Take your calls in the cleanest room and walk outside in the afternoon window.",
      impact: "−20% PM2.5 exposure",
      why: "Working from home removes the commute dose entirely; timing the one outdoor break to the clean window keeps it that way.",
    };
  }
  return {
    tip: "Keep walking or cycling, but route along back streets instead of the main road.",
    impact: "−22% PM2.5 exposure",
    why: "Traffic corridors can carry double the fine particles of parallel residential streets a block away.",
  };
}

function cookingIndoorTip(cooking) {
  if (cooking === "wood" || cooking === "kerosene") {
    return {
      tip: "Cook with the window open and a fan pulling air out, and never leave the stove smouldering.",
      impact: "−40% indoor PM2.5",
      why: "Solid and kerosene fuel produce fine particles indoors at the source; extraction removes them before they spread through the home.",
    };
  }
  return {
    tip: "Run the kitchen exhaust every time you cook, and start it a minute before the pan heats.",
    impact: "−30% indoor PM2.5",
    why: "Frying and toasting generate ultrafine particles that extraction catches at the source instead of letting them settle on soft furnishings.",
  };
}

export function buildFallbackPlan({ place, aqi, groups, commute, cooking }) {
  const groupsList = groups || [];
  const hasKids = groupsList.includes("kids");
  const hasElders = groupsList.includes("elders");
  const hasAsthma = groupsList.includes("asthma");
  const hasPets = groupsList.includes("pets");

  const routine = [
    windowTip(aqi),
    commuteTip(commute),
    aqi > 150
      ? {
          tip: "Check the reading before the school run and keep car windows shut with the fan on recirculate.",
          impact: "−20% in-car PM2.5",
          why: "Cabin filters work best on recirculate, and a closed cabin keeps the plume from the vehicle ahead out of the seats.",
        }
      : {
          tip: "Do the school run on foot or by cycle while the air is still in the clean window.",
          impact: "0.9 kg CO2 / day",
          why: "Short trips are the least efficient use of an engine, so replacing them is where the cheapest emission cuts sit.",
        },
  ];

  const indoor = [
    cookingIndoorTip(cooking),
    aqi > 100
      ? {
          tip: "Run a HEPA purifier in the room you sleep in, sized to the room, with the door shut.",
          impact: "−45% bedroom PM2.5",
          why: "A purifier cleans the air it can actually pull. Sealing one room and sizing the unit to its volume beats a large unit in an open house.",
        }
      : {
          tip: "Cross-ventilate for 15 minutes in the afternoon instead of leaving windows ajar all day.",
          impact: "−25% indoor PM2.5",
          why: "Short bursts of clean afternoon air flush accumulated indoor particles without letting the evening peak seep in.",
        },
    {
      tip: "Wet-mop floors and wipe sills twice a week, and keep a mat at every door.",
      impact: "−12% indoor PM2.5",
      why: "Settled dust is resuspended by walking and sweeping; wet cleaning removes it instead of lifting it back into the air.",
    },
  ];

  const swaps = [
    commute === "car"
      ? {
          tip: "Carpool or take transit two days a week and combine the remaining car trips into one loop.",
          impact: "12 kg CO2 / week",
          why: "Cold starts and short trips burn fuel out of proportion to distance, so consolidating trips cuts the most emissions per kilometre.",
        }
      : {
          tip: "Keep one errand day a week car-free and plan the route so nothing needs a second trip.",
          impact: "4 kg CO2 / week",
          why: "Fewer, fuller trips replace several inefficient short ones, and the air near your home improves for everyone on the street.",
        },
    cooking === "wood" || cooking === "kerosene"
      ? {
          tip: "Plan a switch to LPG or an induction hob for daily cooking, keeping solid fuel for outdoor use only.",
          impact: "9 kg CO2 / week",
          why: "Cleaner combustion removes both the indoor particle source and a large share of the household's black carbon.",
        }
      : {
          tip: "Batch-cook twice a week and use a lid and the right burner size.",
          impact: "3 kg CO2 / week",
          why: "Lidded pans and matched burners cut cooking energy by roughly a fifth without changing what you eat.",
        },
    {
      tip: "Replace one beef or dairy meal a week with a pulse or millet dish.",
      impact: "5 kg CO2 / week",
      why: "Plant proteins need a fraction of the land, water and fuel of animal protein, which is where most food emissions sit.",
    },
  ];

  const alerts = [];
  if (hasKids) {
    alerts.push({
      tip: "Keep outdoor play under 30 minutes when the AQI is above 150, and move it indoors.",
      impact: "−30% child exposure",
      why: "Children breathe more air per kilogram of body weight and play harder, so the same hour outdoors costs them more.",
    });
  }
  if (hasElders) {
    alerts.push({
      tip: "Ask older household members to skip the morning walk above AQI 150 and to keep reliever medicine nearby.",
      impact: "−25% peak exposure",
      why: "Older lungs clear particles more slowly, and the pre-dawn peak is when exposure per minute is highest.",
    });
  }
  if (hasAsthma) {
    alerts.push({
      tip: "Keep a well-fitted N95 by the door and check the reading before any outdoor exertion.",
      impact: "−50% inhaled particles",
      why: "A sealed N95 filters fine particles that trigger airway inflammation; cloth and surgical masks do not.",
    });
  }
  if (hasPets) {
    alerts.push({
      tip: "Wipe your pet's paws and coat after walks, and keep walks short above AQI 200.",
      impact: "−15% indoor PM2.5",
      why: "Particles settle on fur and come back inside with them, then get resuspended as they move around the home.",
    });
  }
  if (alerts.length < 3) {
    alerts.push({
      tip: "Agree a household check-in on days above AQI 200: who is going out, when, and for how long.",
      impact: "−20% avoidable exposure",
      why: "Most exposure is a series of small unplanned trips; naming them in advance is what actually shortens them.",
    });
  }
  if (alerts.length < 3) {
    alerts.push({
      tip: "Keep one sealed room with a purifier ready for smoky evenings, with water and masks inside.",
      impact: "−40% evening exposure",
      why: "Having the clean room already set up means the household uses it in the hour it matters instead of improvising.",
    });
  }

  return {
    routine,
    indoor,
    swaps,
    alerts: alerts.slice(0, 3),
    source: "rules",
    place,
  };
}

export function computeTotals(profile, aqi) {
  const commuteKg = { car: 14, "two-wheeler": 6.5, bus: 2.4, cycle: 0, walk: 0, wfh: 4.5 };
  const cookKg = { wood: 9, kerosene: 7.5, gas: 3.2, electric: 1.1 };
  const co2 = Math.round(((commuteKg[profile.commute] ?? 3) + (cookKg[profile.cooking] ?? 2)) * 10) / 10;

  const base = aqi > 200 ? 34 : aqi > 150 ? 29 : aqi > 100 ? 24 : aqi > 50 ? 17 : 9;
  const exposure = Math.min(48, Math.round(base + (profile.groups?.length ?? 0) * 1.5));

  const groupCount = profile.groups?.length ?? 0;
  const days = groupCount >= 2 ? 21 : groupCount === 1 ? 18 : 14;

  return { co2, exposure, days };
}

export { COMMUTE_TEXT, COOKING_TEXT };