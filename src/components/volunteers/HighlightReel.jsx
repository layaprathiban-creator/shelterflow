import React, { useEffect, useState } from "react";
import PrivateImage from "@/components/shared/PrivateImage";

export default function HighlightReel({ items }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (items.length < 2) return;
    const t = setInterval(() => setI((n) => (n + 1) % items.length), 3500);
    return () => clearInterval(t);
  }, [items.length]);
  const cur = items[i % items.length];
  return (
    <div className="relative rounded-2xl overflow-hidden border bg-card">
      <PrivateImage key={cur.id} src={cur.ref} alt={cur.animal || "Animal photo"} className="w-full h-52 object-cover" />
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-3 pb-2 pt-6 text-white">
        <p className="text-sm font-semibold">{cur.animal}</p>
        <p className="text-xs opacity-90">by {cur.by}</p>
      </div>
      <div className="absolute top-2 inset-x-0 flex justify-center gap-1">
        {items.map((it, n) => (
          <button key={it.id} onClick={() => setI(n)} aria-label={`Photo ${n + 1}`} className={`h-1.5 rounded-full transition-all ${n === i ? "w-5 bg-white" : "w-1.5 bg-white/60"}`} />
        ))}
      </div>
    </div>
  );
}