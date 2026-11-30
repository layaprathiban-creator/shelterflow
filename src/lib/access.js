export const LEVEL_LABEL = {
  all_volunteers: "All authorized volunteers",
  assigned_only: "Assigned volunteers only",
  trained_only: "Behavior-team volunteers only",
  staff_only: "Staff only",
};

// Positions that make a volunteer part of the staff/behavior team.
export const BEHAVIOR_POSITIONS = ["dog_behavior_walker", "animal_trainer"];

export function isBehaviorTeam(profile) {
  if (!profile) return false;
  if (profile.trained) return true;
  return (profile.positions || []).some((p) => BEHAVIOR_POSITIONS.includes(p));
}

// Animals that need staff approval: anyone on the behavior team (or assigned by staff) may still work with them.
export const isRestricted = (animal) => (animal.handling_level || "all_volunteers") !== "all_volunteers";

// Whether the signed-in user may work with (start tasks, log activities for) this animal.
export function canHandle(animal, me, profile) {
  if (me.shelter_role === "staff") return true;
  const level = animal.handling_level || "all_volunteers";
  if (level === "all_volunteers") return true;
  if (level === "assigned_only") return (animal.assigned_volunteers || []).includes(me.email);
  if (level === "trained_only") return isBehaviorTeam(profile);
  return false;
}

export function accessNote(animal) {
  const n = animal.name;
  const level = animal.handling_level;
  if (level === "assigned_only") return `${n} can only be handled by volunteers assigned by staff. Please contact staff to be assigned.`;
  if (level === "trained_only") return `${n} is for the behavior team. Please contact staff about joining the behavior team.`;
  return `${n} is handled by staff only. Please don't interact; contact staff with any questions.`;
}

export function knownVolunteers({ volunteers = [], shifts = [], activities = [] }) {
  const map = {};
  const add = (email, name) => { if (email && !map[email]) map[email] = { email, name: name || email, trained: false }; };
  shifts.forEach((s) => add(s.user_email, s.user_name));
  activities.forEach((a) => add(a.volunteer_email, a.volunteer_name));
  volunteers.forEach((v) => { add(v.email, v.name); map[v.email].trained = !!v.trained; map[v.email].profileId = v.id; map[v.email].phone = v.phone || ""; map[v.email].positions = v.positions || []; if (v.name) map[v.email].name = v.name; });
  return Object.values(map).sort((a, b) => a.name.localeCompare(b.name));
}