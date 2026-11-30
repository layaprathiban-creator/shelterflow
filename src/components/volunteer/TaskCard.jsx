import React from "react";
import { positionLabel, PRIORITY_STYLE } from "@/lib/positions";

export default function TaskCard({ task, onClick, note }) {
  return (
    <button onClick={onClick} className="w-full rounded-xl border bg-card p-3 text-left hover:border-primary transition space-y-1">
      <div className="flex items-center justify-between gap-2">
        <p className="font-medium">{task.title || task.suggested_activity || "Task"}</p>
        <span className={`text-xs px-2 py-0.5 rounded-full shrink-0 capitalize ${PRIORITY_STYLE[task.priority || "normal"]}`}>{task.priority || "normal"}</span>
      </div>
      {task.animal_name && <p className="text-xs text-muted-foreground">For {task.animal_name}</p>}
      {task.explanation && <p className="text-xs text-muted-foreground">{task.explanation}</p>}
      {note && <p className="text-xs text-muted-foreground">{note}</p>}
      {task.positions?.length > 0 && <p className="text-[11px] text-muted-foreground">{task.positions.map(positionLabel).join(" · ")}</p>}
    </button>
  );
}