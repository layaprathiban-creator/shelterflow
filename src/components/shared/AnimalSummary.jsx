import React from "react";
import { formatDistanceToNow } from "date-fns";
import { TYPE_LABEL, ACTIVE_STATES, liveOf } from "@/lib/constants";

// At-a-glance enrichment history. `history` is newest first. Only render for users allowed to see the animal.
export default function AnimalSummary({ animal, history }) {
  const last = history[0];
  const counts = {};
  history.filter((a) => a.helpful).forEach((a) => { counts[a.type] = (counts[a.type] || 0) + 1; });
  const helped = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const helpfulNotes = history.filter((a) => a.helpful && a.notes).slice(0, 2);
  return (
    <div className="rounded-2xl border bg-card p-4 space-y-1 text-sm">
      <p><b>Last recorded activity:</b> {last ? `${TYPE_LABEL[last.type]} ${formatDistanceToNow(new Date(last.logged_at || last.created_date), { addSuffix: true })}` : "Nothing recorded yet (this may just mean it wasn't logged)"}</p>
      {ACTIVE_STATES.includes(liveOf(animal)) && <p><b>Right now:</b> {animal.active_volunteer_name || "A volunteer"} is working with {animal.name}</p>}
      {helped.length > 0 && <p><b>Seemed to help:</b> {helped.map(([k, n]) => `${TYPE_LABEL[k]} (${n})`).join(", ")}</p>}
      {helpfulNotes.map((a) => <p key={a.id} className="text-muted-foreground">"{a.notes}"</p>)}
    </div>
  );
}