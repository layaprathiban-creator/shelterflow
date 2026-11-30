import React from "react";
import { formatDistanceToNow } from "date-fns";
import { Footprints, Gamepad2, MessageCircle, GraduationCap, Scissors, Puzzle, Moon, Package, Egg, Utensils, Sparkles } from "lucide-react";
import { TYPE_LABEL } from "@/lib/constants";
import PrivateImage from "@/components/shared/PrivateImage";

const ICONS = {
  walk: Footprints, play: Gamepad2, socialization: MessageCircle, training: GraduationCap, grooming: Scissors, puzzle: Puzzle, quiet_time: Moon,
  changed_toys: Package, interactive_play: Gamepad2, treat_dispenser: Egg, other_enrichment: Sparkles, fed: Utensils,
};

export default function ActivityItem({ a, showVolunteer = true, hidePhoto = false }) {
  const Icon = ICONS[a.type] || Footprints;
  return (
    <div className="flex gap-3 rounded-xl bg-card border p-3">
      <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center shrink-0"><Icon className="w-5 h-5 text-primary" /></div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{TYPE_LABEL[a.type]} with {a.animal_name}{a.duration_minutes ? ` · ${a.duration_minutes} min` : ""}</p>
        <p className="text-xs text-muted-foreground">
          {showVolunteer && a.volunteer_name ? `${a.volunteer_name} · ` : ""}{formatDistanceToNow(new Date(a.logged_at || a.created_date), { addSuffix: true })}
        </p>
        {(a.location || a.walk_details) && <p className="text-xs text-muted-foreground">{[a.location && (a.location === "indoor" ? "Indoor" : "Outdoor"), a.walk_details].filter(Boolean).join(" · ")}</p>}
        {a.notes && <p className="text-sm mt-1 text-foreground/80">{a.notes}</p>}
        {a.corrected_by && <p className="text-xs text-muted-foreground italic">Corrected by staff ({a.corrected_by})</p>}
      </div>
      {a.photo_url && !hidePhoto && <PrivateImage src={a.photo_url} alt={a.animal_name} className="w-14 h-14 rounded-lg object-cover shrink-0" />}
    </div>
  );
}