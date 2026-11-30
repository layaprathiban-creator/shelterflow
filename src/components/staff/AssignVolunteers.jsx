import React from "react";
import { Checkbox } from "@/components/ui/checkbox";

export default function AssignVolunteers({ value, onChange, list }) {
  const toggle = (email, on) => onChange(on ? [...value, email] : value.filter((e) => e !== email));
  return (
    <div className="space-y-2 rounded-xl border p-3">
      <p className="text-xs text-muted-foreground">Assigned volunteers</p>
      {list.length === 0 && <p className="text-sm text-muted-foreground">No volunteers have joined this shelter yet.</p>}
      {list.map((v) => (
        <label key={v.email} className="flex items-center gap-2 text-sm">
          <Checkbox checked={value.includes(v.email)} onCheckedChange={(on) => toggle(v.email, !!on)} />{v.name}
        </label>
      ))}
    </div>
  );
}