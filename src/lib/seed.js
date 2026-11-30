import { base44 } from "@/api/base44Client";

const ANIMALS = [
  { name: "Biscuit", species: "dog", breed: "Beagle mix", age: "3 yrs", staff_priority: "normal", stress_level: "low", ago: 4, needs: "Loves sniffing walks; food motivated.", care_notes: "Pulls on leash. Use front-clip harness." },
  { name: "Juniper", species: "dog", breed: "Shepherd mix", age: "1 yr", staff_priority: "high", stress_level: "elevated", stress_notes: "pacing in kennel in the evenings", handling_level: "assigned_only", assigned_volunteers: ["maya@example.com"], ago: 2, needs: "Needs calm, predictable routines.", care_notes: "Shy with new men. Go slow." },
  { name: "Mochi", species: "cat", breed: "Domestic shorthair", age: "2 yrs", staff_priority: "normal", stress_level: "none", ago: 1, needs: "Enjoys wand toys and window views.", care_notes: "Friendly; needs daily play." },
  { name: "Clover", species: "rabbit", breed: "Holland lop", age: "8 mo", staff_priority: "normal", stress_level: "low", ago: null, needs: "Out-of-pen time and hay puzzles.", care_notes: "Handle gently, support hind legs." },
  { name: "Tank", species: "dog", breed: "Pit bull mix", age: "5 yrs", staff_priority: "urgent", stress_level: "high", stress_notes: "barrier reactivity at kennel front", handling_level: "trained_only", ago: 6, needs: "Long-term resident; needs novelty and decompression.", care_notes: "Experienced handlers only for walks." },
  { name: "Pumpkin", species: "cat", breed: "Orange tabby", age: "6 yrs", staff_priority: "normal", stress_level: "elevated", stress_notes: "hiding more than usual", ago: 3, needs: "Prefers quiet company.", care_notes: "Senior; soft bedding." },
  { name: "Waffles", species: "dog", breed: "Corgi mix", age: "4 yrs", status: "foster", staff_priority: "normal", stress_level: "none", ago: 2, needs: "Social and treat-driven.", care_notes: "In foster, visits on weekends." },
  { name: "Olive", species: "cat", breed: "Tuxedo", age: "1 yr", status: "adopted", staff_priority: "normal", stress_level: "none", ago: 9, needs: "", care_notes: "Adopted last week." },
];
const VOLS = [["maya@example.com", "Maya R."], ["dev@example.com", "Dev P."], ["lena@example.com", "Lena K."]];
// Run after the user has joined the new shelter. Demo activities are added by the server.
export async function seedSamples(shelterId) {
  const shelter = { id: shelterId };
  await base44.entities.Animal.bulkCreate(
    ANIMALS.map(({ ago, ...a }) => ({ status: "available", live_status: "available", stress_notes: "", ...a, is_demo: true, shelter_id: shelter.id }))
  );
  await base44.functions.invoke("shelterAccess", { action: "seed_activities" });
  await base44.entities.VolunteerProfile.bulkCreate(VOLS.map(([email, n], i) => ({ shelter_id: shelter.id, email, name: n, trained: i === 0 })));
  await base44.entities.Shift.bulkCreate(VOLS.flatMap(([email, n], i) => [1, 3, 5].map((d) => ({
    shelter_id: shelter.id, user_email: email, user_name: n,
    check_in: new Date(Date.now() - (d + i) * 864e5).toISOString(),
    check_out: new Date(Date.now() - (d + i) * 864e5 + (2 + i) * 36e5).toISOString(),
  }))));
}