import React from "react";
import { POSITIONS } from "@/lib/positions";
import { Checkbox } from "@/components/ui/checkbox";

function Group({ title, items, value, onChange }) {
  const toggle = (key, on) => onChange(on ? [...value, key] : value.filter((k) => k !== key));
  return (
    <div className="space-y-1">
      <p className="text-xs font-medium text-muted-foreground">{title}</p>
      {items.map((p) => (
        <label key={p.key} className="flex items-center gap-2 text-sm">
          <Checkbox checked={value.includes(p.key)} onCheckedChange={(on) => toggle(p.key, !!on)} />{p.label}
        </label>
      ))}
    </div>
  );
}

export default function PositionPicker({ value = [], onChange }) {
  return (
    <div className="space-y-3">
      <Group title="Main positions" items={POSITIONS.filter((p) => p.focus)} value={value} onChange={onChange} />
      <Group title="Other positions" items={POSITIONS.filter((p) => !p.focus)} value={value} onChange={onChange} />
    </div>
  );
}