import React from "react";
import { Link } from "react-router-dom";
import { format, formatDistanceToNow } from "date-fns";

const WINDOW = 14 * 24 * 3600 * 1000;

export default function InsightAdoptions({ notifications }) {
  const recent = notifications.filter((n) => n.kind === "adopted" && Date.now() - new Date(n.created_date) < WINDOW);
  return (
    <div className="space-y-2">
      <p className="text-xs text-muted-foreground">Animals adopted in the past 14 days.</p>
      {recent.length === 0 && <p className="text-sm text-muted-foreground">No adoptions in the past 14 days.</p>}
      {recent.map((n) => (
        <Link key={n.id} to={n.animal_id ? `/animals/${n.animal_id}` : "#"} className="block rounded-xl border bg-card px-3 py-2 text-sm">
          <b>{n.animal_name}</b> was adopted
          <span className="block text-xs text-muted-foreground">{format(new Date(n.created_date), "MMM d")} · {formatDistanceToNow(new Date(n.created_date), { addSuffix: true })}</span>
        </Link>
      ))}
    </div>
  );
}