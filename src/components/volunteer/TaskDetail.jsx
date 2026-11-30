import React, { useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useRefresh } from "@/lib/useShelterData";
import { startOfDay } from "date-fns";
import { levelFor } from "@/lib/priority";
import { liveOf, ACTIVE_STATES, HOLD_STATES } from "@/lib/constants";
import { releaseAnimal } from "@/lib/liveStatus";
import { accessNote, isRestricted } from "@/lib/access";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Lightbulb, Loader2 } from "lucide-react";
import LogActivityDialog from "@/components/shared/LogActivityDialog";
import LiveStatusBadge from "@/components/shared/LiveStatusBadge";

export default function TaskDetail({ item, onClose, me, animals }) {
  const [busy, setBusy] = useState(false);
  const [logOpen, setLogOpen] = useState(false);
  const [msg, setMsg] = useState("");
  const refresh = useRefresh();
  const { animal, reasons, suggestion, score, task } = item || {};
  const kind = /walk/i.test(suggestion || "") && animal?.species === "dog" ? "walk" : "enrichment";
  if (!item) return null;
  const mineTask = task?.status === "claimed" && task.claimed_by_email === me.email;
  const approved = item.approved !== false;
  const live = liveOf(animal);
  const held = !task && (HOLD_STATES.includes(live) || ACTIVE_STATES.includes(live));

  const claim = async () => {
    setBusy(true); setMsg("");
    // Authorization, duplicate claims and live status are checked on the server.
    const { data } = await base44.functions.invoke("claimTask", {
      animal_id: animal.id, activity_type: kind, suggested_activity: suggestion,
      day_start: startOfDay(new Date()).toISOString(),
    });
    await refresh(); setBusy(false);
    if (data.ok) onClose(); else setMsg(data.message);
  };

  const cancel = async (flag) => {
    setBusy(true);
    await releaseAnimal(animal.id, flag ? "needs_review" : "available");
    if (flag) await base44.entities.Report.create({ shelter_id: me.shelter_id, kind: "concern", animal_id: animal.id, animal_name: animal.name, body: "Activity cancelled and flagged for staff review.", from_email: me.email, from_name: me.full_name, status: "new" });
    await refresh(); setBusy(false); onClose();
  };

  return (
    <>
      <Dialog open={!logOpen} onOpenChange={(o) => !o && onClose()}>
        <DialogContent>
          <DialogHeader><DialogTitle className="font-heading text-2xl">{animal.name}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">{animal.breed} · {animal.age} · <span className={`px-2 py-0.5 rounded-full text-xs ${levelFor(score, item.insufficient).cls}`}>{levelFor(score, item.insufficient).label}{item.insufficient ? "" : " priority"}</span>
              {isRestricted(animal) && <span className="ml-1 px-2 py-0.5 rounded-full text-xs bg-secondary text-foreground">Staff approval</span>}</p>
            <LiveStatusBadge animal={animal} />
            <div className="rounded-xl bg-secondary/60 p-3 text-sm flex gap-2"><Lightbulb className="w-4 h-4 mt-0.5 text-primary shrink-0" /><span><b>Suggested:</b> {suggestion}</span></div>
            <div><p className="text-sm font-medium mb-1">Why this ranking</p>
              <ul className="list-disc pl-5 text-sm space-y-0.5">{reasons.map((r) => <li key={r}>{r}</li>)}</ul></div>
            {animal.needs && <p className="text-sm"><b>Needs:</b> {animal.needs}</p>}
            {animal.care_notes && <p className="text-sm"><b>Care notes:</b> {animal.care_notes}</p>}
            {animal.dietary_restrictions && <p className="text-sm"><b>Dietary restrictions:</b> {animal.dietary_restrictions}</p>}
            {animal.preferences && <p className="text-sm"><b>Likes/dislikes:</b> {animal.preferences}</p>}
            <Link to={`/animals/${animal.id}`} className="text-sm text-primary underline">View full profile</Link>
            {msg && <p className="text-sm rounded-lg bg-amber-100 text-amber-900 p-2">{msg}</p>}
            {!approved && <p className="text-sm rounded-lg bg-secondary/60 p-2">{accessNote(animal)}</p>}
            {!task && !held && approved && (
              <Button className="w-full" onClick={claim} disabled={busy}>{busy && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}Start</Button>
            )}
            {held && <p className="text-sm text-muted-foreground">This animal isn't available to start right now. Contact staff if you think that's a mistake.</p>}
            {mineTask && (
              <div className="space-y-2">
                <Button className="w-full" onClick={() => setLogOpen(true)}>Finish &amp; log activity</Button>
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" disabled={busy} onClick={() => cancel(false)}>Cancel task</Button>
                  <Button variant="outline" disabled={busy} onClick={() => cancel(true)}>Cancel &amp; flag for staff</Button>
                </div>
              </div>
            )}
            {task && !mineTask && <p className="text-sm text-muted-foreground">This task is {task.status} by {task.claimed_by_name}.</p>}
          </div>
        </DialogContent>
      </Dialog>
      <LogActivityDialog open={logOpen} onOpenChange={(o) => { setLogOpen(o); if (!o) onClose(); }} me={me} animals={animals} animal={animal} />
    </>
  );
}