import { canHandle, isBehaviorTeam } from "@/lib/access";

// Homeward Pet volunteer positions. Positions describe a volunteer's role only.
// They never grant app access or override an animal's handling restrictions.
export const POSITIONS = [
  { key: "cat_care", label: "Cat Care", focus: true, species: ["cat"] },
  { key: "dog_behavior_walker", label: "Dog Behavior Team (Walker)", focus: true, species: ["dog"] },
  { key: "dog_feeder_cleaner", label: "Dog Feeder/Cleaner", focus: true, species: ["dog"] },
  { key: "dog_walker", label: "Dog Walker", focus: true, species: ["dog"] },
  { key: "midday_cat_enrichment", label: "Mid-Day Cat Enrichment", focus: true, species: ["cat"] },
  { key: "midday_dog_enrichment", label: "Mid-Day Dog Enrichment", focus: true, species: ["dog"] },
  { key: "animal_trainer", label: "Volunteer Animal Trainer", focus: true, species: ["dog", "cat"] },
  { key: "clinic_assistant", label: "Clinic Assistant" },
  { key: "facilities", label: "Facilities" },
  { key: "food_bank", label: "Food Bank" },
  { key: "foster_care", label: "Foster Care" },
  { key: "foster_supply_restocker", label: "Foster Supply Re-Stocker" },
  { key: "laundry", label: "Laundry" },
  { key: "reception", label: "Reception / Customer Care" },
];
const BY_KEY = Object.fromEntries(POSITIONS.map((p) => [p.key, p]));
export const positionLabel = (k) => BY_KEY[k]?.label || k;

// Volunteers with no positions yet see every animal (so existing volunteers are unaffected).
export function fitsAnimal(positions, animal) {
  if (!positions?.length) return true;
  return positions.some((k) => BY_KEY[k]?.species?.includes(animal.species));
}

// Whether an open task is shown to this volunteer. Claiming is re-checked on the server.
export function canSeeTask(task, me, profile, animal) {
  if (task.status !== "open") return false;
  if (me.shelter_role === "staff") return true;
  if (task.assigned_email) return task.assigned_email === me.email;
  if (task.positions?.length && !task.positions.some((k) => (profile?.positions || []).includes(k))) return false;
  if (task.requires_trained && !isBehaviorTeam(profile)) return false;
  if (animal && !canHandle(animal, me, profile)) return false;
  return true;
}

const RANK = { urgent: 0, high: 1, normal: 2 };
export const byPriority = (a, b) => (RANK[a.priority] ?? 2) - (RANK[b.priority] ?? 2);
export const PRIORITY_STYLE = { urgent: "bg-rose-100 text-rose-800", high: "bg-amber-100 text-amber-800", normal: "bg-stone-200 text-stone-700" };