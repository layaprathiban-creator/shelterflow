import React from "react";

const colors = [
  { hex: "#3E5D84", role: "primary", cls: "bg-primary" },
  { hex: "#F9F5F0", role: "background", cls: "bg-background border border-border" },
  { hex: "#1D2735", role: "text", cls: "bg-foreground" },
  { hex: "#F6DCCB", role: "accent", cls: "bg-accent" },
];

export default function BrandKit() {
  return (
    <div className="min-h-screen bg-muted flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-2xl rounded-3xl border border-border bg-background p-8 sm:p-12 shadow-sm">
        <p className="font-mono text-sm tracking-widest text-muted-foreground uppercase">ShelterFlow Brand Kit</p>
        <h1 className="font-heading text-5xl sm:text-6xl font-extrabold text-primary mt-6">ShelterFlow</h1>
        <p className="text-lg text-foreground mt-2">Every animal, every day.</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8">
          {colors.map((c) => (
            <div key={c.role}>
              <div className={`h-20 rounded-xl ${c.cls}`} />
              <p className="mt-3 font-medium text-foreground">{c.hex}</p>
              <p className="text-sm text-muted-foreground">{c.role}</p>
            </div>
          ))}
        </div>
        <p className="mt-8 text-foreground"><span className="font-bold">Type:</span> Nunito (headings) · Nunito Sans (body)</p>
        <p className="mt-4 text-foreground"><span className="font-bold">Tone:</span> warm · caring · clear</p>
      </div>
    </div>
  );
}