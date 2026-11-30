import React, { useState } from "react";
import { Navigate, useOutletContext } from "react-router-dom";
import { useShelterData } from "@/lib/useShelterData";
import { hoursFor } from "@/lib/priority";
import { Button } from "@/components/ui/button";
import { Loader2, Plus } from "lucide-react";
import Stat from "@/components/shared/Stat";
import ActivityItem from "@/components/shared/ActivityItem";
import LogActivityDialog from "@/components/shared/LogActivityDialog";
import PrivateImage from "@/components/shared/PrivateImage";

export default function ActivityPage() {
  const { me } = useOutletContext();
  const { animals, activities, shifts, loading } = useShelterData(me.shelter_id);
  const [open, setOpen] = useState(false);
  if (me.shelter_role === "staff") return <Navigate to="/home" replace />;
  if (loading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-primary" /></div>;

  const mine = activities.filter((a) => a.volunteer_email === me.email);
  const helped = new Set(mine.map((a) => a.animal_id));
  const adopted = animals.filter((a) => helped.has(a.id) && a.status === "adopted");
  const photos = mine.filter((a) => a.photo_url && animals.some((x) => x.id === a.animal_id));
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-2xl">My impact</h1>
        <Button onClick={() => setOpen(true)}><Plus className="w-4 h-4 mr-1" />Log activity</Button>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Stat label="Hours" value={hoursFor(shifts, me.email).toFixed(1)} />
        <Stat label="Activities" value={mine.length} />
        <Stat label="Animals helped" value={helped.size} />
        <Stat label="Adoption connections" value={adopted.length} hint={adopted.map((a) => a.name).join(", ") || "Animals you worked with that get adopted"} />
      </div>
      <section className="space-y-2">
        <h2 className="font-heading text-xl">Recent activity</h2>
        {mine.length === 0 && <p className="text-sm text-muted-foreground">No activities yet. Log your first one!</p>}
        {mine.slice(0, 8).map((a) => <ActivityItem key={a.id} a={a} showVolunteer={false} />)}
      </section>
      <section className="space-y-2">
        <h2 className="font-heading text-xl">Photo gallery</h2>
        {photos.length === 0 ? <p className="text-sm text-muted-foreground">Photos you attach to activities appear here.</p> : (
          <div className="grid grid-cols-3 gap-2">{photos.map((p) => (
            <div key={p.id} className="relative"><PrivateImage src={p.photo_url} alt={p.animal_name} link className="aspect-square w-full rounded-xl object-cover" />
              <span className="absolute bottom-1 left-1 text-[10px] bg-black/50 text-white px-1.5 rounded">{p.animal_name}</span></div>
          ))}</div>
        )}
      </section>
      <LogActivityDialog open={open} onOpenChange={setOpen} me={me} animals={animals} />
    </div>
  );
}