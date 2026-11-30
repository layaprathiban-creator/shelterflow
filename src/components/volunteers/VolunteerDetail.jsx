import React from "react";
import { formatDistanceToNow } from "date-fns";
import { base44 } from "@/api/base44Client";
import { useRefresh } from "@/lib/useShelterData";
import { positionLabel } from "@/lib/positions";
import PositionPicker from "@/components/volunteers/PositionPicker";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function VolunteerDetail({ v, me, onClose }) {
  const refresh = useRefresh();
  const savePositions = async (positions) => {
    const added = positions.filter((p) => !(v.positions || []).includes(p));
    if (v.profileId) await base44.entities.VolunteerProfile.update(v.profileId, { positions });
    else await base44.entities.VolunteerProfile.create({ shelter_id: me.shelter_id, email: v.email, name: v.name, trained: v.trained, positions });
    if (added.length) await base44.entities.Notification.create({ shelter_id: me.shelter_id, kind: "position", target_email: v.email, message: added.map(positionLabel).join(", "), seen_by: [] });
    await refresh();
  };
  return (
    <>
      <Dialog open={!!v} onOpenChange={(o) => !o && onClose()}>
        <DialogContent className="max-w-sm max-h-[88vh] overflow-y-auto">
          {v && (
            <>
              <DialogHeader><DialogTitle>{v.name}</DialogTitle></DialogHeader>
              <div className="text-sm space-y-1">
                <p className="text-muted-foreground">{v.email}</p>
                <p>{v.phone ? <a href={`tel:${v.phone}`} className="text-primary underline">{v.phone}</a> : <span className="text-muted-foreground">No phone number added</span>}</p>
                <p>{v.last ? `Last active ${formatDistanceToNow(v.last, { addSuffix: true })}` : "Not active yet"}</p>
                <p><b>{v.hours.toFixed(1)}</b> hrs · {v.checkins} check-ins</p>
                <p>{v.acts} activities · {v.animals} animals</p>
              </div>
              <div className="border-t pt-3 space-y-2">
                <p className="text-sm font-medium">Positions</p>
                <p className="text-xs text-muted-foreground">Positions help match tasks. They don't change app access or animal permissions.</p>
                <PositionPicker value={v.positions || []} onChange={savePositions} />
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}