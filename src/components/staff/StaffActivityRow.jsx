import React, { useState } from "react";
import { format } from "date-fns";
import { base44 } from "@/api/base44Client";
import { useRefresh } from "@/lib/useShelterData";
import { TYPE_LABEL, LOG_TYPES } from "@/lib/constants";
import { useToast } from "@/components/ui/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import ActivityItem from "@/components/shared/ActivityItem";

export default function StaffActivityRow({ a, me }) {
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({
    type: a.type, duration_minutes: String(a.duration_minutes || ""), notes: a.notes || "", walk_details: a.walk_details || "",
    location: a.location || "indoor", when: format(new Date(a.logged_at || a.created_date), "yyyy-MM-dd'T'HH:mm"),
  });
  const refresh = useRefresh();
  const { toast } = useToast();
  const save = async () => {
    const { when, ...rest } = f;
    await base44.entities.Activity.update(a.id, { ...rest, duration_minutes: Number(f.duration_minutes) || 0, logged_at: new Date(when).toISOString(), corrected_by: me.full_name, corrected_at: new Date().toISOString() });
    await refresh(); setOpen(false); toast({ title: "Record corrected" });
  };
  const remove = async () => {
    if (!window.confirm("Delete this activity record?")) return;
    await base44.entities.Activity.delete(a.id);
    await refresh(); setOpen(false); toast({ title: "Record deleted" });
  };
  return (
    <div>
      <ActivityItem a={a} />
      <button className="text-xs text-primary underline mt-1" onClick={() => setOpen(true)}>Correct this record</button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle className="font-heading">Correct activity record</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <Select value={f.type} onValueChange={(v) => setF({ ...f, type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{(LOG_TYPES.includes(f.type) ? LOG_TYPES : [f.type, ...LOG_TYPES]).map((k) => <SelectItem key={k} value={k}>{TYPE_LABEL[k] || k}</SelectItem>)}</SelectContent>
              </Select>
              <Input type="number" min="0" value={f.duration_minutes} onChange={(e) => setF({ ...f, duration_minutes: e.target.value })} placeholder="Minutes" />
              <Input type="datetime-local" value={f.when} onChange={(e) => setF({ ...f, when: e.target.value })} />
              <Select value={f.location} onValueChange={(v) => setF({ ...f, location: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="indoor">Indoor</SelectItem><SelectItem value="outdoor">Outdoor</SelectItem></SelectContent>
              </Select>
            </div>
            {f.type === "walk" && <Input placeholder="Walk details" value={f.walk_details} onChange={(e) => setF({ ...f, walk_details: e.target.value })} />}
            <Textarea placeholder="Notes" value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} />
            <div className="grid grid-cols-2 gap-2"><Button variant="outline" onClick={remove}>Delete record</Button><Button onClick={save}>Save correction</Button></div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}