const DAY = 864e5;
const STRESS_PTS = { none: 0, low: 5, elevated: 15, high: 25 };
const PRIORITY_PTS = { normal: 0, high: 20, urgent: 40 };

export function lastActivityTime(animalId, activities) {
  return activities.filter((a) => a.animal_id === animalId)
    .reduce((m, a) => Math.max(m, new Date(a.logged_at || a.created_date).getTime()), 0);
}

const TYPE_SUGGEST = {
  walk: "Leash walk with a sniff break",
  changed_toys: "Fresh toy rotation in the kennel",
  interactive_play: "Interactive play session",
  treat_dispenser: "Easter eggs/treat dispensers",
  other_enrichment: "Other enrichment time",
  fed: "Feeding and food puzzle time",
  training: "Short training session (sit, shake)",
  play: "Play session", socialization: "Socialization time",
  grooming: "Gentle grooming", puzzle: "Foraging puzzle", quiet_time: "Quiet sit-and-talk", enrichment_toy: "Enrichment toy time",
};

// Learn from volunteer feedback: favor the activity type this animal enjoyed most, skip ones it did not.
export function learnedPreference(animalId, activities) {
  const score = {};
  activities.filter((x) => x.animal_id === animalId && typeof x.helpful === "boolean" && TYPE_SUGGEST[x.type]).forEach((x) => {
    score[x.type] = (score[x.type] || 0) + (x.helpful ? 1 : -1);
  });
  const best = Object.entries(score).sort((p, q) => q[1] - p[1])[0];
  return { score, best: best && best[1] > 0 ? best[0] : null };
}

function suggest(a, days, activities) {
  const { score, best } = learnedPreference(a.id, activities);
  const calm = a.stress_level === "high" || a.stress_level === "elevated";
  if (best && !(calm && !["changed_toys", "treat_dispenser", "quiet_time", "grooming"].includes(best)) && !(best === "walk" && a.species !== "dog")) return `${TYPE_SUGGEST[best]} (they enjoyed this before)`;
  const base = suggestBase(a, days);
  return base;
}

function suggestBase(a, days) {
  if (a.stress_level === "high" || a.stress_level === "elevated") return "Quiet sit-and-talk or calm hand-feeding (low stimulation)";
  if (a.species === "dog") return days === null || days > 2 ? "Leash walk with a sniff break" : "Short training session (sit, shake)";
  if (a.species === "cat") return "Wand-toy play and window perch time";
  return "Out-of-cage time with a foraging puzzle";
}

export function rankAnimals(animals, activities, allow = null) {
  return animals
    .filter((a) => !["adopted", "foster", "medical_hold"].includes(a.status))
    .filter((a) => !allow || allow(a))
    .map((a) => {
      const last = lastActivityTime(a.id, activities);
      const days = last ? (Date.now() - last) / DAY : null;
      let score = 0;
      const reasons = [];
      const hasInfo = last > 0 || PRIORITY_PTS[a.staff_priority] || a.needs || STRESS_PTS[a.stress_level] >= 15;
      if (days === null) { score += 15; reasons.push("No activity on record yet. That may just mean none was logged, so check the profile"); }
      else if (days >= 1) { score += Math.min(days, 7) * 8; reasons.push(`Last enrichment ${Math.floor(days)} day${Math.floor(days) === 1 ? "" : "s"} ago`); }
      else { score -= 20; reasons.push("Already had enrichment today"); }
      if (PRIORITY_PTS[a.staff_priority]) { score += PRIORITY_PTS[a.staff_priority]; reasons.push(`Staff priority: ${a.staff_priority}`); }
      if (STRESS_PTS[a.stress_level] >= 15) { score += STRESS_PTS[a.stress_level]; reasons.push(`Staff noted ${a.stress_level} stress${a.stress_notes ? `: ${a.stress_notes}` : ""}`); }
      if (a.needs) { score += 5; reasons.push(`Staff-noted need: ${a.needs.slice(0, 80)}`); }
      if (!hasInfo) reasons.push("Not enough data to judge priority");
      return { animal: a, score: Math.round(score), reasons, days, suggestion: suggest(a, days, activities), insufficient: !hasInfo };
    })
    .sort((x, y) => y.score - x.score);
}

export function levelFor(score, insufficient = false) {
  if (insufficient) return { label: "Not enough data", cls: "bg-stone-200 text-stone-700" };
  if (score >= 55) return { label: "High", cls: "bg-rose-100 text-rose-800" };
  if (score >= 25) return { label: "Medium", cls: "bg-amber-100 text-amber-800" };
  return { label: "Low", cls: "bg-emerald-100 text-emerald-800" };
}

export function hoursFor(shifts, email) {
  return shifts.filter((s) => !email || s.user_email === email).reduce((sum, s) => {
    const end = s.check_out ? new Date(s.check_out) : new Date();
    return sum + Math.max(0, (end - new Date(s.check_in)) / 36e5);
  }, 0);
}