import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useRefresh } from "@/lib/useShelterData";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import PositionPicker from "@/components/volunteers/PositionPicker";

const EMPTY = { title: "", instructions: "", kind: "enrichment", animal: "none", positions: [], trained: false, priority: "normal", why: "", assignee: "none" };

export default function NewTaskDialog({ open, onOpenChange, me, animals, people }) {
  const [f, setF] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const refresh = useRefresh();
  const set = (k) => (v) => setF((p) => ({ ...p, [k]: v }));
  const animal = animals.find((a) => a.id === f.animal);
  const person = people.find((p) => p.email === f.assignee);
  const needsAnimal = f.kind === "walk";
  const valid = f.title.trim() && (!needsAnimal || animal);

  const create = async () => {
    setBusy(true);
    await base44.entities.Task.create({
      shelter_id: me.shelter_id, title: f.title.trim(), instructions: f.instructions.trim(), activity_type: f.kind,
      animal_id: f.kind === "general" ? undefined : animal?.id, animal_name: f.kind === "general" ? undefined : animal?.name,
      positions: f.positions, requires_trained: f.trained, priority: f.priority, explanation: f.why.trim(),
      assigned_email: person?.email, assigned_name: person?.name, status: "open",
    });
    await refresh();
    setBusy(false); setF(EMPTY); onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[88vh] overflow-y-auto">
        <DialogHeader><DialogTitle className="font-heading">New task</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <Input placeholder="Task name" value={f.title} onChange={(e) => set("title")(e.target.value)} />
          <Textarea placeholder="Instructions" value={f.instructions} onChange={(e) => set("instructions")(e.target.value)} />
          <Select value={f.kind} onValueChange={set("kind")}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="enrichment">Enrichment activity</SelectItem><SelectItem value="walk">Dog walk</SelectItem>
              <SelectItem value="general">General task (feeding, cleaning, laundry, restocking)</SelectItem>
            </SelectContent>
          </Select>
          {f.kind !== "general" && (
            <Select value={f.animal} onValueChange={set("animal")}>
              <SelectTrigger><SelectValue placeholder="Animal" /></SelectTrigger>
              <SelectContent>
                {!needsAnimal && <SelectItem value="none">No specific animal</SelectItem>}
                {animals.filter((a) => a.status !== "adopted").map((a) => <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>)}
              </SelectContent>
            </Select>
          )}
          <div className="grid grid-cols-2 gap-2">
            <Select value={f.priority} onValueChange={set("priority")}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="normal">Normal</SelectItem><SelectItem value="high">High</SelectItem><SelectItem value="urgent">Urgent</SelectItem></SelectContent>
            </Select>
            <Select value={f.assignee} onValueChange={set("assignee")}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="none">Any eligible volunteer</SelectItem>{people.map((p) => <SelectItem key={p.email} value={p.email}>{p.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <Input placeholder="Why this matters (shown to volunteers)" value={f.why} onChange={(e) => set("why")(e.target.value)} />
          <label className="flex items-center justify-between text-sm">Requires a trained volunteer<Switch checked={f.trained} onCheckedChange={set("trained")} /></label>
          <div><p className="text-sm font-medium mb-1">Volunteer positions (leave empty for any)</p><PositionPicker value={f.positions} onChange={set("positions")} /></div>
          <p className="text-xs text-muted-foreground">Animal handling restrictions always apply, whatever positions you pick.</p>
          <Button className="w-full" disabled={!valid || busy} onClick={create}>{busy && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}Create task</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}