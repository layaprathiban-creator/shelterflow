import React, { useState } from "react";
import { Link } from "react-router-dom";
import { startOfDay } from "date-fns";
import { base44 } from "@/api/base44Client";
import { useRefresh } from "@/lib/useShelterData";
import { positionLabel, PRIORITY_STYLE } from "@/lib/positions";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

// Open (staff-created) tasks and the volunteer's own in-progress general tasks.
export default function OpenTaskDetail({ task, animal, me, onClose }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [notes, setNotes] = useState("");
  const refresh = useRefresh();
  const mine = task.status === "claimed" && task.claimed_by_email === me.email;

  const run = async (fn) => { setBusy(true); setMsg(""); const ok = await fn(); await refresh(); setBusy(false); if (ok) onClose(); };
  const claim = () => run(async () => {
    const { data } = await base44.functions.invoke("claimTask", { task_id: task.id, day_start: startOfDay(new Date()).toISOString() });
    if (!data.ok) setMsg(data.message);
    return data.ok;
  });
  const complete = () => run(async () => {
    await base44.entities.Task.update(task.id, { status: "completed", completed_at: new Date().toISOString(), completion_notes: notes.trim() });
    return true;
  });
  const release = () => run(async () => {
    await base44.entities.Task.update(task.id, { status: "open", claimed_by_email: "", claimed_by_name: "", claimed_at: null });
    return true;
  });

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle className="font-heading text-2xl">{task.title || "Task"}</DialogTitle></DialogHeader>
        <div className="space-y-3 text-sm">
          <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${PRIORITY_STYLE[task.priority || "normal"]}`}>{task.priority || "normal"} priority</span>
          {task.explanation && <p><b>Why:</b> {task.explanation}</p>}
          {task.instructions && <p className="whitespace-pre-wrap"><b>Instructions:</b> {task.instructions}</p>}
          {task.positions?.length > 0 && <p className="text-muted-foreground">For: {task.positions.map(positionLabel).join(", ")}</p>}
          {task.requires_trained && <p className="text-muted-foreground">Requires a trained volunteer.</p>}
          {animal && <Link to={`/animals/${animal.id}`} className="text-primary underline block">View {animal.name}'s profile</Link>}
          {msg && <p className="rounded-lg bg-amber-100 text-amber-900 p-2">{msg}</p>}
          {task.status === "open" && <Button className="w-full" onClick={claim} disabled={busy}>{busy && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}Claim &amp; start</Button>}
          {mine && (
            <div className="space-y-2">
              <Textarea placeholder="Completion notes (optional)" value={notes} onChange={(e) => setNotes(e.target.value)} />
              <Button className="w-full" onClick={complete} disabled={busy}>Mark complete</Button>
              <Button className="w-full" variant="outline" onClick={release} disabled={busy}>Release task</Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}