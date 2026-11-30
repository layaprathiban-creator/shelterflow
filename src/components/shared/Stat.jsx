import React from "react";

export default function Stat({ label, value, hint }) {
  return (
    <div className="rounded-xl bg-card border px-3 py-2">
      <p className="font-heading text-xl text-primary leading-tight">{value}</p>
      <p className="text-xs font-medium">{label}</p>
      {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  );
}