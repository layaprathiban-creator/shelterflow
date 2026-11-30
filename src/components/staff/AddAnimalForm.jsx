import React from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const EMPTY_ANIMAL = {
  name: "", species: "dog", breed: "", age: "", sex: "unknown", weight: "", color: "", fixed: "unknown",
  kennel: "", intake_date: "", microchip: "", house_trained: "unknown", good_with: [],
  dietary_restrictions: "", preferences: "", stress_notes: "", needs: "", care_notes: "",
};

const Pick = ({ label, value, onChange, options }) => (
  <div className="space-y-1"><p className="text-xs text-muted-foreground">{label}</p>
    <Select value={value} onValueChange={onChange}><SelectTrigger><SelectValue /></SelectTrigger>
      <SelectContent>{options.map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent></Select></div>
);
const Lbl = ({ label, children }) => <div className="space-y-1"><p className="text-xs text-muted-foreground">{label}</p>{children}</div>;
const YNU = [["unknown", "Unknown"], ["yes", "Yes"], ["no", "No"]];

export default function AddAnimalForm({ form, setForm }) {
  const set = (k) => (v) => setForm({ ...form, [k]: v });
  const text = (k) => ({ value: form[k], onChange: (e) => set(k)(e.target.value) });
  const toggleGood = (g) => set("good_with")(form.good_with.includes(g) ? form.good_with.filter((x) => x !== g) : [...form.good_with, g]);
  return (
    <div className="space-y-3">
      <Lbl label="Name"><Input {...text("name")} /></Lbl>
      <div className="grid grid-cols-2 gap-2">
        <Pick label="Species" value={form.species} onChange={set("species")} options={["dog", "cat", "rabbit", "other"].map((s) => [s, s])} />
        <Pick label="Sex" value={form.sex} onChange={set("sex")} options={[["unknown", "Unknown"], ["female", "Female"], ["male", "Male"]]} />
        <Lbl label="Breed"><Input {...text("breed")} /></Lbl>
        <Lbl label="Age"><Input placeholder="e.g. 3 years" {...text("age")} /></Lbl>
        <Lbl label="Weight"><Input placeholder="e.g. 45 lbs" {...text("weight")} /></Lbl>
        <Lbl label="Color / markings"><Input {...text("color")} /></Lbl>
        <Pick label="Spayed / neutered" value={form.fixed} onChange={set("fixed")} options={YNU} />
        <Pick label="House trained" value={form.house_trained} onChange={set("house_trained")} options={YNU} />
        <Lbl label="Kennel / room"><Input {...text("kennel")} /></Lbl>
        <Lbl label="Intake date"><Input type="date" {...text("intake_date")} /></Lbl>
      </div>
      <Lbl label="Microchip number"><Input {...text("microchip")} /></Lbl>
      <Lbl label="Good with">
        <div className="flex gap-2">{["dogs", "cats", "kids"].map((g) => (
          <button type="button" key={g} onClick={() => toggleGood(g)}
            className={`px-3 py-1 rounded-full border text-sm capitalize ${form.good_with.includes(g) ? "bg-primary border-primary" : "bg-card"}`}>{g}</button>
        ))}</div>
      </Lbl>
      <Textarea placeholder="Likes and dislikes" {...text("preferences")} />
      <Textarea placeholder="Dietary restrictions" {...text("dietary_restrictions")} />
      <Textarea placeholder="Behavior / stress notes" {...text("stress_notes")} />
      <Textarea placeholder="Individual enrichment needs" {...text("needs")} />
      <Textarea placeholder="Care notes" {...text("care_notes")} />
    </div>
  );
}