import React from "react";
import { base44 } from "@/api/base44Client";
import { useRefresh } from "@/lib/useShelterData";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { PartyPopper, Home, X } from "lucide-react";
import TrainedCelebration from "@/components/volunteer/TrainedCelebration";
import AnimalAvatar from "@/components/shared/AnimalAvatar";

const WEEK = 14 * 24 * 3600 * 1000;

export default function VolunteerNotices({ me, notifications }) {
  const refresh = useRefresh();
  const unseen = notifications.filter(
    (n) => !(n.seen_by || []).includes(me.email) && Date.now() - new Date(n.created_date) < WEEK
  );
  const adopted = unseen.filter((n) => n.kind === "adopted");
  const foster = unseen.filter((n) => n.kind === "foster");
  const dismiss = async (n) => {
    await base44.entities.Notification.update(n.id, { seen_by: [...(n.seen_by || []), me.email] });
    await refresh();
  };
  const first = adopted[0];
  const trained = unseen.find((n) => (n.kind === "trained" || n.kind === "position") && n.target_email === me.email);

  return (
    <>
      <TrainedCelebration me={me} notice={trained} />
      {foster.map((n) => (
        <div key={n.id} className="flex items-center gap-3 rounded-xl border bg-card p-3">
          <Home className="w-5 h-5 text-primary shrink-0" />
          <p className="flex-1 text-sm"><span className="font-medium">{n.animal_name}</span> has moved to a foster home and is no longer at the shelter.</p>
          <Button size="icon" variant="ghost" onClick={() => dismiss(n)}><X className="w-4 h-4" /></Button>
        </div>
      ))}
      <Dialog open={!!first} onOpenChange={(o) => !o && first && dismiss(first)}>
        <DialogContent className="text-center items-center">
          {first && (
            <>
              <div className="mx-auto"><AnimalAvatar animal={{ name: first.animal_name, photo_url: first.animal_photo_url }} size="w-24 h-24" /></div>
              <DialogHeader className="items-center">
                <PartyPopper className="w-8 h-8 text-primary" />
                <DialogTitle className="font-heading text-2xl">{first.animal_name} got adopted!</DialogTitle>
                <DialogDescription>Congratulations and thank you. Your time and care helped {first.animal_name} find a forever home.</DialogDescription>
              </DialogHeader>
              <Button className="w-full" onClick={() => dismiss(first)}>Celebrate</Button>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}