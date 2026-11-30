import React, { useEffect } from "react";
import confetti from "canvas-confetti";
import { base44 } from "@/api/base44Client";
import { useRefresh } from "@/lib/useShelterData";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { GraduationCap } from "lucide-react";

export default function TrainedCelebration({ me, notice }) {
  const refresh = useRefresh();
  useEffect(() => {
    if (notice) confetti({ particleCount: 140, spread: 80, origin: { y: 0.6 }, zIndex: 9999, colors: ["#e8c9a8", "#f3dcc4", "#2f5d8f", "#4a7bb0"] });
  }, [notice?.id]);
  const dismiss = async () => {
    await base44.entities.Notification.update(notice.id, { seen_by: [...(notice.seen_by || []), me.email] });
    await refresh();
  };
  return (
    <Dialog open={!!notice} onOpenChange={(o) => !o && notice && dismiss()}>
      <DialogContent className="text-center items-center">
        <DialogHeader className="items-center">
          <GraduationCap className="w-10 h-10 text-primary" />
          <DialogTitle className="font-heading text-2xl">{notice?.kind === "position" ? "You have a new position!" : "You're on the behavior team!"}</DialogTitle>
          <DialogDescription>{notice?.kind === "position" ? `Congratulations. Staff has assigned you: ${notice.message}.` : "Congratulations. Staff has made you a trained volunteer, so you can now work with trained-only animals."}</DialogDescription>
        </DialogHeader>
        <Button className="w-full" onClick={dismiss}>Celebrate</Button>
      </DialogContent>
    </Dialog>
  );
}