import React from "react";
import { formatDistanceToNow } from "date-fns";
import PrivateImage from "@/components/shared/PrivateImage";
import HighlightReel from "@/components/volunteers/HighlightReel";

export default function VolunteerPhotos({ photos, activities }) {
  const items = [
    ...photos.map((p) => ({ id: `p${p.id}`, ref: p.url, animal: p.animal_name, by: p.uploaded_by_name || p.uploaded_by_email, date: p.created_date })),
    ...activities.filter((a) => a.photo_url).map((a) => ({ id: `a${a.id}`, ref: a.photo_url, animal: a.animal_name, by: a.volunteer_name || a.volunteer_email, date: a.logged_at || a.created_date })),
  ].sort((a, b) => new Date(b.date) - new Date(a.date));
  if (items.length === 0) return <p className="text-sm text-muted-foreground">No photos have been sent in yet.</p>;
  return (
    <div className="space-y-4">
      <section className="space-y-2">
        <h2 className="font-heading text-lg">Highlight reel</h2>
        <HighlightReel items={items.slice(0, 8)} />
      </section>
      <section className="space-y-2">
        <h2 className="font-heading text-lg">All photos ({items.length})</h2>
        <div className="grid grid-cols-3 gap-1.5">
          {items.map((i) => (
            <PrivateImage key={i.id} src={i.ref} alt={i.animal || "Animal photo"} link title={`${i.animal || ""} · ${i.by || ""} · ${formatDistanceToNow(new Date(i.date), { addSuffix: true })}`} className="w-full aspect-square object-cover rounded-lg" />
          ))}
        </div>
      </section>
    </div>
  );
}