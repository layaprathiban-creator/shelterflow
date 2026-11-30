import React from "react";
import { Link } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import { ACTIVE_STATES, HOLD_STATES, liveOf } from "@/lib/constants";
import AnimalAvatar from "@/components/shared/AnimalAvatar";
import LiveStatusBadge from "@/components/shared/LiveStatusBadge";

export default function LiveBoard({ animals }) {
  const live = animals.filter((a) => a.status !== "adopted" && [...ACTIVE_STATES, ...HOLD_STATES].includes(liveOf(a)));
  return (
    <section className="space-y-2">
      <h2 className="font-heading text-lg">Live now</h2>
      {live.length === 0 && <p className="text-sm text-muted-foreground">No activities in progress. Every animal is available for enrichment.</p>}
      {live.map((a) => (
        <Link key={a.id} to={`/animals/${a.id}`} className="flex items-center gap-3 rounded-xl border bg-card p-2.5">
          <AnimalAvatar animal={a} size="w-10 h-10" />
          <div className="flex-1 min-w-0">
            <p className="font-medium">{a.name}</p>
            <div className="flex flex-wrap items-center gap-1"><LiveStatusBadge animal={a} />
              {a.active_since && <span className="text-xs text-muted-foreground">started {formatDistanceToNow(new Date(a.active_since), { addSuffix: true })}</span>}</div>
          </div>
        </Link>
      ))}
    </section>
  );
}