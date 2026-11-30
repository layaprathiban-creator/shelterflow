export const TYPE_LABEL = {
  changed_toys: "Changed out toys",
  interactive_play: "Interactive play",
  treat_dispenser: "Easter eggs/treat dispensers",
  other_enrichment: "Other Enrichment",
  walk: "Walk",
  fed: "Fed",
  training: "Training",
  // Older activity types, kept so past records still read correctly
  play: "Play", socialization: "Socialization", grooming: "Grooming", puzzle: "Puzzle enrichment",
  quiet_time: "Quiet time", enrichment_toy: "Enrichment toy", other: "Other approved activity",
};
// The options a volunteer picks from when logging an activity.
export const LOG_TYPES = ["changed_toys", "interactive_play", "treat_dispenser", "other_enrichment", "walk", "fed", "training"];
export const TYPE_EMOJI = { walk: "🦮", play: "🎾", socialization: "💬", training: "🎓", grooming: "🪮", puzzle: "🧩", quiet_time: "🌙" };
export const SPECIES_EMOJI = { dog: "🐕", cat: "🐈", rabbit: "🐇", other: "🐾" };
export const STATUS_LABEL = { available: "Available", foster: "In foster", medical_hold: "Medical hold", adopted: "Adopted" };
export const STATUS_STYLE = {
  available: "bg-emerald-100 text-emerald-800", foster: "bg-sky-100 text-sky-800",
  medical_hold: "bg-amber-100 text-amber-800", adopted: "bg-violet-100 text-violet-800",
};
export const LIVE_LABEL = {
  available: "Available for enrichment", in_progress: "Enrichment in progress", out_for_walk: "Out for a walk",
  unavailable: "Temporarily unavailable", needs_review: "Needs staff review",
};
export const LIVE_STYLE = {
  available: "bg-emerald-100 text-emerald-800", in_progress: "bg-sky-100 text-sky-800", out_for_walk: "bg-indigo-100 text-indigo-800",
  unavailable: "bg-stone-200 text-stone-700", needs_review: "bg-rose-100 text-rose-800",
};
export const ACTIVE_STATES = ["in_progress", "out_for_walk"];
export const HOLD_STATES = ["unavailable", "needs_review"];
export const liveOf = (a) => a.live_status || "available";
export const DISCLAIMER = "Suggestions are based on logged shelter data to support staff judgment. They are not a medical or emotional diagnosis.";