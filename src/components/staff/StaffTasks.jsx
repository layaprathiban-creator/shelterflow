import React, { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { base44 } from "@/api/base44Client";
import { useRefresh } from "@/lib/useShelterData";
import { knownVolunteers } from "@/lib/access";
import { releaseAnimal } from "@/lib/liveStatus";
import { positionLabel, PRIORITY_STYLE } from "@/lib/positions";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import NewTaskDialog from "@/components/staff/NewTaskDialog";

const STATUS = { open: "Open", claimed: "In progress", completed: "Completed" };

function who(t) {
  if (t.status === "claimed") return `${t.claimed_by_name} is working on this`;
  if (t.status === "completed") return `Done by ${t.claimed_by_name}${t.completed_at ? ` ${formatDistanceToNow(new Date(t.completed_at), { addSuffix: true })}` : ""}`;
  return t.assigned_name ? `Assigned to ${t.assigned_name}` : "Any eligible volunteer";
}

export default function StaffTasks({ tasks, animals, volunteers, shifts, activities, me }) {
  const [open, setOpen] = useState(false);
  const refresh = useRefresh();
  const people = knownVolunteers({ volunteers, shifts, activities });
  const list = [...tasks.filter((t) => t.status === "open" || t.status === "claimed"), ...tasks.filter((t) => t.status === "completed").slice(0, 5)];
  const cancel = async (t) => {
    if (t.status === "claimed" && t.animal_id) await releaseAnimal(t.animal_id);
    else await base44.entities.Task.update(t.id, { status: "cancelled", cancelled_at: new Date().toISOString() });
    await refresh();
  };
  return (
    <section className="space-y-2">
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-lg">Tasks</h2>
        <Button size="sm" onClick={() => setOpen(true)}><Plus className="w-4 h-4 mr-1" />New task</Button>
      </div>
      {list.length === 0 && <p className="text-sm text-muted-foreground">No open tasks. Create one to assign enrichment or general work.</p>}
      {list.map((t) => (
        <div key={t.id} className="rounded-xl border bg-card p-3 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <p className="font-medium text-sm">{t.title || t.suggested_activity || "Task"}{t.animal_name && <span className="text-muted-foreground"> · {t.animal_name}</span>}</p>
            <span className="text-xs px-2 py-0.5 rounded-full bg-secondary shrink-0">{STATUS[t.status]}</span>
          </div>
          <p className="text-xs text-muted-foreground">{who(t)}</p>
          {t.status === "completed" && t.completion_notes && <p className="text-xs">Notes: {t.completion_notes}</p>}
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] text-muted-foreground truncate">
              <span className={`px-1.5 py-0.5 rounded-full mr-1 capitalize ${PRIORITY_STYLE[t.priority || "normal"]}`}>{t.priority || "normal"}</span>
              {t.positions?.length ? t.positions.map(positionLabel).join(" · ") : "Any position"}
            </p>
            {t.status !== "completed" && <Button size="sm" variant="ghost" onClick={() => cancel(t)}>Cancel</Button>}
          </div>
        </div>
      ))}
      <NewTaskDialog open={open} onOpenChange={setOpen} me={me} animals={animals} people={people} />
    </section>
  );
}