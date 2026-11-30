import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

export function useMe() {
  return useQuery({ queryKey: ["me"], staleTime: 5 * 60 * 1000, queryFn: () => base44.auth.me() });
}

// Shelter lists are cached for a minute so moving between pages doesn't re-request every list.
// Writes still call useRefresh(), which refetches them right away.
function useList(name, shelterId) {
  return useQuery({
    queryKey: [name, shelterId],
    enabled: !!shelterId,
    staleTime: 60 * 1000,
    queryFn: async () => (await base44.entities[name].filter({ shelter_id: shelterId }, { sort: "-created_date", limit: 300 })).items,
  });
}

export function useShelterData(shelterId) {
  const animals = useList("Animal", shelterId);
  const activities = useList("Activity", shelterId);
  const tasks = useList("Task", shelterId);
  const shifts = useList("Shift", shelterId);
  const photos = useList("AnimalPhoto", shelterId);
  const notifications = useList("Notification", shelterId);
  const reports = useList("Report", shelterId);
  const volunteers = useList("VolunteerProfile", shelterId);
  const sortedActs = [...(activities.data || [])].sort(
    (a, b) => new Date(b.logged_at || b.created_date) - new Date(a.logged_at || a.created_date)
  );
  return {
    animals: animals.data || [], activities: sortedActs, tasks: tasks.data || [], shifts: shifts.data || [], photos: photos.data || [],
    notifications: notifications.data || [], reports: reports.data || [], volunteers: volunteers.data || [],
    loading: volunteers.isLoading || reports.isLoading || photos.isLoading || notifications.isLoading || animals.isLoading || activities.isLoading || tasks.isLoading || shifts.isLoading,
  };
}

// Only the app's data lists are refetched after a change — not every cached query
// (photo links and page state stay as they are, which keeps requests well under the rate limit).
const REFRESH_KEYS = ["me", "Animal", "Activity", "Task", "Shift", "AnimalPhoto", "Notification", "Report", "VolunteerProfile", "Message", "ShelterContact", "Shelter"];

export function useRefresh() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ predicate: (q) => REFRESH_KEYS.includes(String(q.queryKey[0])) });
}