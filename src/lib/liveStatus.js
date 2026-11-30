import { base44 } from "@/api/base44Client";

// Cancels any open claim on the animal and resets its live status. Cancelled tasks are never counted as completed.
export async function releaseAnimal(animalId, status = "available") {
  const open = (await base44.entities.Task.filter({ animal_id: animalId, status: "claimed" }, { limit: 20 })).items;
  const now = new Date().toISOString();
  await Promise.all(open.map((t) => base44.entities.Task.update(t.id, { status: "cancelled", cancelled_at: now })));
  await base44.entities.Animal.update(animalId, { live_status: status, active_volunteer_email: "", active_volunteer_name: "", active_since: "" });
}