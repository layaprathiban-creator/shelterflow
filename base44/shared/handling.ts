// Positions that make a volunteer part of the staff/behavior team.
export const BEHAVIOR_POSITIONS = ['dog_behavior_walker', 'animal_trainer'];

export function isBehaviorTeam(profile) {
  if (!profile) return false;
  if (profile.trained) return true;
  return (profile.positions || []).some((p) => BEHAVIOR_POSITIONS.includes(p));
}

// Whether a signed-in user may work with (start tasks, log activities for) an animal.
export function canHandle(animal, user, profile) {
  if (user.shelter_role === 'staff') return true;
  const level = animal.handling_level || 'all_volunteers';
  if (level === 'all_volunteers') return true;
  if (level === 'assigned_only') return (animal.assigned_volunteers || []).includes(user.email);
  if (level === 'trained_only') return isBehaviorTeam(profile);
  return false;
}