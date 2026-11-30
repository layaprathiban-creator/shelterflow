import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useRefresh, useShelterData } from "@/lib/useShelterData";
import { releaseAnimal } from "@/lib/liveStatus";
import { knownVolunteers } from "@/lib/access";
import { ACTIVE_STATES, liveOf } from "@/lib/constants";
import { useToast } from "@/components/ui/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import AssignVolunteers from "@/components/staff/AssignVolunteers";

const Field = ({ label, value, onChange, options }) => (
  <div className="space-y-1"><p className="text-xs text-muted-foreground">{label}</p>
    <Select value={value} onValueChange={onChange}><SelectTrigger><SelectValue /></SelectTrigger>
      <SelectContent>{options.map((o) => <SelectItem key={o} value={o}>{o.replaceAll("_", " ")}</SelectItem>)}</SelectContent></Select></div>
);

export default function AnimalEditor({ animal }) {
  const { volunteers, shifts, activities } = useShelterData(animal.shelter_id);
  const [f, setF] = useState({
    staff_priority: animal.staff_priority, stress_level: animal.stress_level, status: animal.status, live_status: liveOf(animal),
    handling_level: animal.handling_level || "all_volunteers", assigned_volunteers: animal.assigned_volunteers || [],
    dietary_restrictions: animal.dietary_restrictions || "", preferences: animal.preferences || "",
    stress_notes: animal.stress_notes || "", care_notes: animal.care_notes || "", needs: animal.needs || "",
  });
  const refresh = useRefresh();
  const { toast } = useToast();
  const set = (k) => (v) => setF({ ...f, [k]: v });
  const save = async () => {
    // Staff changing the live status away from "in progress" releases the volunteer's claim.
    if (!ACTIVE_STATES.includes(f.live_status) && (animal.active_volunteer_email || ACTIVE_STATES.includes(liveOf(animal)))) await releaseAnimal(animal.id, f.live_status);
    await base44.entities.Animal.update(animal.id, f);
    await refresh();
    toast({ title: "Saved", description: "Volunteer task queue and permissions are updated." });
  };
  return (
    <div className="rounded-2xl border bg-card p-4 space-y-3">
      <h2 className="font-heading text-lg">Staff controls</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        <Field label="Priority" value={f.staff_priority} onChange={set("staff_priority")} options={["normal", "high", "urgent"]} />
        <Field label="Stress" value={f.stress_level} onChange={set("stress_level")} options={["none", "low", "elevated", "high"]} />
        <Field label="Status" value={f.status} onChange={set("status")} options={["available", "foster", "medical_hold", "adopted"]} />
        <Field label="Live status" value={f.live_status} onChange={set("live_status")} options={["available", "in_progress", "out_for_walk", "unavailable", "needs_review"]} />
        <Field label="Who can handle" value={f.handling_level} onChange={set("handling_level")} options={["all_volunteers", "assigned_only", "trained_only", "staff_only"]} />
      </div>
      {f.handling_level === "assigned_only" && <AssignVolunteers value={f.assigned_volunteers} onChange={set("assigned_volunteers")} list={knownVolunteers({ volunteers, shifts, activities })} />}
      <Textarea placeholder="Dietary restrictions" value={f.dietary_restrictions} onChange={(e) => set("dietary_restrictions")(e.target.value)} />
      <Textarea placeholder="Likes and dislikes" value={f.preferences} onChange={(e) => set("preferences")(e.target.value)} />
      <Textarea placeholder="Behavior / stress notes" value={f.stress_notes} onChange={(e) => set("stress_notes")(e.target.value)} />
      <Textarea placeholder="Individual needs" value={f.needs} onChange={(e) => set("needs")(e.target.value)} />
      <Textarea placeholder="Care notes" value={f.care_notes} onChange={(e) => set("care_notes")(e.target.value)} />
      <Button onClick={save} className="w-full">Save changes</Button>
    </div>
  );
}