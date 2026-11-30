import React from "react";
import { Link } from "react-router-dom";
import { lastActivityTime } from "@/lib/priority";

export default function InsightGaps({ animals, activities }) {
  const rows = animals.filter((a) => a.status !== "adopted")
    .map((a) => ({ a, last: lastActivityTime(a.id, activities) }))
    .filter((x) => !x.last || Date.now() - x.last > 3 * 864e5)
    .sort((x, y) => x.last - y.last);
  return (
    <div className="space-y-2">
      <p className="text-xs text-muted-foreground">Animals with no enrichment logged in 3+ days.</p>
      {rows.length === 0 && <p className="text-sm">Every animal has had enrichment recently.</p>}
      {rows.map(({ a, last }) => (
        <Link key={a.id} to={`/animals/${a.id}`} className="flex items-center justify-between rounded-xl border bg-card px-3 py-2 text-sm">
          <b>{a.name}</b>
          <span className="text-xs text-muted-foreground">{last ? `${Math.floor((Date.now() - last) / 864e5)} days ago` : "Never"}</span>
        </Link>
      ))}
    </div>
  );
}