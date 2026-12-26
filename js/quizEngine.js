/* Leash — Deterministic matching engine, stretch planner, and dynamic copy */

import { BASELINE_PLANS, DOGS, REASON_COPY, TRAITS } from "./data.js";

const WEIGHTS = {
  energy: 1.4,
  morning: 1.0,
  routine: 1.1,
  social: 1.2,
  sass: 1.4
};

function clamp(num, min, max) {
  return Math.max(min, Math.min(max, num));
}

/**
 * Compute normalized 1–5 user traits from selected quiz option indices.
 * Raw sums range roughly from -6..+7 per trait depending on choices.
 */
export function computeUserProfile(answers) {
  const raw = { energy: 0, morning: 0, routine: 0, social: 0, sass: 0 };
  let burst = false;
  let reason = "no_space";
  let baseline = "light";

  for (const ans of answers) {
    if (!ans) continue;
    if (ans.reason) reason = ans.reason;
    if (ans.baseline) baseline = ans.baseline;
    if (ans.burst) burst = true;
    if (ans.weights) {
      for (const trait of TRAITS) {
        if (typeof ans.weights[trait] === "number") {
          raw[trait] += ans.weights[trait];
        }
      }
    }
  }

  // Scale raw weights smoothly into 1..5 centered at 3
  const normalized = {};
  for (const trait of TRAITS) {
    const scaled = 3 + raw[trait] * 0.42;
    normalized[trait] = clamp(Number(scaled.toFixed(2)), 1, 5);
  }

  return { raw, normalized, burst, reason, baseline };
}

/**
 * Compute personalized daily stretch plan (+10–20% over baseline)
 * with subtle breed-specific twist so personality shapes the walk.
 */
export function computeWalkPlan(dog, baselineKey) {
  const base = BASELINE_PLANS[baselineKey] || BASELINE_PLANS.light;
  let dailyMinutes = base.dailyMinutes;
  let morningMin = base.morningMin;
  let eveningMin = base.eveningMin;
  let dailySteps = base.dailySteps;
  let twistNote = base.note;

  if (dog.paceModifier === "sniff") {
    twistNote = `${base.note} Speed doesn't matter — aim for 2–3 proper sniff stops per loop.`;
  } else if (dog.paceModifier === "brisk") {
    dailyMinutes = Math.round((dailyMinutes * 1.1) / 5) * 5;
    morningMin = Math.round((morningMin * 1.1) / 5) * 5;
    eveningMin = dailyMinutes - morningMin;
    dailySteps = Math.round((dailySteps * 1.08) / 100) * 100;
    twistNote = `${dog.name} adds a slight briskness bump plus one daily mini-job (try a new corner).`;
  } else if (dog.paceModifier === "burst") {
    morningMin = Math.max(10, Math.round((dailyMinutes * 0.6) / 5) * 5);
    eveningMin = Math.max(10, dailyMinutes - morningMin);
    twistNote = `One crisp morning loop (${morningMin} min) and a short sunset stretch (${eveningMin} min).`;
  }

  return {
    baselineLabel: base.label,
    currentSteps: base.currentSteps,
    dailyMinutes,
    dailySteps,
    morningMin,
    eveningMin,
    morningSteps: Math.round((dailySteps * (morningMin / dailyMinutes)) / 50) * 50,
    eveningSteps: Math.round((dailySteps * (eveningMin / dailyMinutes)) / 50) * 50,
    stretchPct: base.stretchPct,
    twistNote
  };
}

/**
 * Generate 3 human-sounding "Why you two fit" lines based on closest traits
 * plus the user's real Q1 reason for not having a dog yet.
 */
export function buildFitLines(dog, profile) {
  const rankedTraits = TRAITS.map((trait) => ({
    trait,
    diff: Math.abs(profile.normalized[trait] - dog.traits[trait]),
    val: profile.normalized[trait]
  })).sort((a, b) => a.diff - b.diff);

  const lines = [];
  for (const item of rankedTraits) {
    if (lines.length >= 2) break;
    const { trait, val } = item;
    if (trait === "energy") {
      lines.push(
        val <= 2.6
          ? "You both treat speed as optional — showing up beats sprinting."
          : "You like moving with real momentum once you actually step outside."
      );
    } else if (trait === "morning") {
      lines.push(
        val <= 2.7
          ? "Neither of you trusts alarms before 8. You meet the day gently."
          : "You're both quietly out the door while the block is still waking up."
      );
    } else if (trait === "routine") {
      lines.push(
        val >= 3.2
          ? "Same door, same window, calm habit — predictability is your superpower."
          : "You don't need rigid military schedules, just one reliable anchor."
      );
    } else if (trait === "social") {
      lines.push(
        val >= 3.3
          ? "You stop to actually notice the neighborhood. He investigates every corner."
          : "Headphones in, loop done, zero forced small talk required."
      );
    } else if (trait === "sass") {
      lines.push(
        val >= 3.3
          ? "Bubbly pep talks bounce right off you — you respond to a dog with opinions."
          : "Kindness beats lectures. You show up best for gentle loyalty."
      );
    }
  }

  lines.push(REASON_COPY[profile.reason] || REASON_COPY.no_space);
  return lines;
}

/**
 * Score all 6 dogs, apply burst bonus & tie-breaker favoring slight stretch,
 * and return ranked list with credible 74%–98% Match % values.
 */
export function matchDogs(answers) {
  const profile = computeUserProfile(answers);
  const baselineEnergy =
    profile.baseline === "low" ? 2 : profile.baseline === "light" ? 3 : profile.baseline === "moderate" ? 4 : 5;

  const scored = DOGS.map((dog) => {
    let dist = 0;
    for (const trait of TRAITS) {
      const diff = profile.normalized[trait] - dog.traits[trait];
      dist += WEIGHTS[trait] * diff * diff;
    }

    if (profile.burst && dog.burst) {
      dist = Math.max(0, dist - 2.0);
    }

    // Tiny tie-breaker: gently prefer dogs slightly above current baseline comfort zone
    const stretchGap = dog.traits.energy - baselineEnergy;
    const tieAdjust = stretchGap > 0 && stretchGap <= 2 ? -0.15 : 0;

    return {
      dog,
      distance: dist,
      rankScore: dist + tieAdjust,
      matchPct: clamp(Math.round(98 - dist * 1.4), 74, 98),
      plan: computeWalkPlan(dog, profile.baseline),
      fitLines: buildFitLines(dog, profile)
    };
  }).sort((a, b) => a.rankScore - b.rankScore);

  return {
    profile,
    primary: scored[0],
    runnerUp: scored[1],
    all: scored
  };
}
