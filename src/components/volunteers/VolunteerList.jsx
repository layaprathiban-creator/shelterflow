import React, { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { ChevronRight } from "lucide-react";
import { hoursFor } from "@/lib/priority";
import { knownVolunteers } from "@/lib/access";
import VolunteerDetail from "@/components/volunteers/VolunteerDetail";

export default function VolunteerList({ activities, shifts, volunteers, me }) {
  const [openEmail, setOpenEmail] = useState(null);
  const rows = knownVolunteers({ volunteers, shifts, activities }).map((v) => {
    const mine = activities.filter((a) => a.volunteer_email === v.email);
    const times = [
      ...mine.map((a) => new Date(a.logged_at || a.created_date).getTime()),
      ...shifts.filter((s) => s.user_email === v.email).map((s) => new Date(s.check_out || s.check_in).getTime()),
    ];
    return {
      ...v,
      last: times.length ? Math.max(...times) : 0,
      hours: hoursFor(shifts, v.email),
      checkins: shifts.filter((s) => s.user_email === v.email).length,
      acts: mine.length,
      animals: new Set(mine.map((a) => a.animal_id)).size,
    };
  });
  const selected = rows.find((v) => v.email === openEmail);
  return (
    <div className="space-y-1.5">
      {rows.length === 0 && <p className="text-sm text-muted-foreground">No volunteers have joined yet.</p>}
      {rows.map((v) => (
        <button key={v.email} onClick={() => setOpenEmail(v.email)} className="w-full flex items-center gap-2 rounded-lg border bg-card px-3 py-2 text-left">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{v.name}</p>
            <p className="text-xs text-muted-foreground">{v.last ? `Active ${formatDistanceToNow(v.last, { addSuffix: true })}` : "Not active yet"}</p>
          </div>
          <span className="text-xs text-muted-foreground shrink-0">{v.hours.toFixed(1)} hrs</span>
          <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
        </button>
      ))}
      <VolunteerDetail v={selected} me={me} onClose={() => setOpenEmail(null)} />
    </div>
  );
}