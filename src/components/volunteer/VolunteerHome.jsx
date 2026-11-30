import React, { useEffect, useRef, useState } from "react";
import { canHandle } from "@/lib/access";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useShelterData, useRefresh } from "@/lib/useShelterData";
import { rankAnimals, levelFor, hoursFor } from "@/lib/priority";
import { fitsAnimal, canSeeTask, positionLabel } from "@/lib/positions";
import { Button } from "@/components/ui/button";
import { LogIn, LogOut, Loader2, ChevronRight } from "lucide-react";
import VolunteerNotices from "@/components/volunteer/VolunteerNotices";
import MessagesCard from "@/components/messages/MessagesCard";
import Stat from "@/components/shared/Stat";
import AnimalAvatar from "@/components/shared/AnimalAvatar";

export default function VolunteerHome({ me }) {
  const { animals, activities, shifts, tasks, notifications, reports, volunteers, loading } = useShelterData(me.shelter_id);
  const refresh = useRefresh();
  const [busy, setBusy] = useState(false);
  const mine = shifts.filter((s) => s.user_email === me.email);
  const open = mine.find((s) => !s.check_out);
  const profile = volunteers.find((v) => v.email === me.email);
  const top = rankAnimals(animals, activities, (a) => canHandle(a, me, profile) && fitsAnimal(profile?.positions, a)).slice(0, 3);
  const openCount = tasks.filter((t) => canSeeTask(t, me, profile, animals.find((a) => a.id === t.animal_id))).length;
  const made = useRef(false);
  useEffect(() => {
    if (loading || profile || made.current) return;
    made.current = true;
    base44.entities.VolunteerProfile.create({ shelter_id: me.shelter_id, email: me.email, name: me.full_name }).then(refresh);
  }, [loading, profile]);

  const toggle = async () => {
    setBusy(true);
    if (open) await base44.entities.Shift.update(open.id, { check_out: new Date().toISOString() });
    else await base44.entities.Shift.create({ shelter_id: me.shelter_id, user_email: me.email, user_name: me.full_name, check_in: new Date().toISOString() });
    await refresh();
    setBusy(false);
  };

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-primary" /></div>;
  return (
    <div className="space-y-6">
      <div><p className="text-sm text-muted-foreground">Welcome back</p><h1 className="font-heading text-2xl">{me.full_name?.split(" ")[0] || "Volunteer"}</h1>
        {profile?.positions?.length > 0 && <p className="text-xs text-muted-foreground mt-1">{profile.positions.map(positionLabel).join(" · ")}</p>}</div>
      <VolunteerNotices me={me} notifications={notifications} />
      <MessagesCard me={me} />
      <div className="rounded-3xl bg-gradient-to-br from-secondary/70 to-background border border-secondary p-5 space-y-3 shadow-sm">
        <p className="text-sm text-muted-foreground">{open ? `Checked in at ${new Date(open.check_in).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}` : "You're not checked in"}</p>
        <Button onClick={toggle} disabled={busy} size="lg" className="w-full rounded-full shadow-md">
          {busy ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : open ? <LogOut className="w-4 h-4 mr-2" /> : <LogIn className="w-4 h-4 mr-2" />}
          {open ? "Check out" : "Check in"}
        </Button>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Stat label="Hours volunteered" value={hoursFor(shifts, me.email).toFixed(1)} hint="Includes current shift" />
        <Stat label="Shifts" value={mine.length} />
      </div>
      <section className="space-y-2">
        <div className="flex justify-between items-center"><h2 className="font-heading text-xl">Priority</h2><Link to="/tasks" className="text-sm text-primary">See all</Link></div>
        {openCount > 0 && <Link to="/tasks" className="block rounded-xl bg-secondary/60 p-3 text-sm">{openCount} task{openCount === 1 ? "" : "s"} from staff {openCount === 1 ? "is" : "are"} open for you</Link>}
        {top.length === 0 && <p className="text-sm text-muted-foreground">Nothing to recommend yet for your positions and access. Ask staff if you expected to see animals here.</p>}
        {top.map(({ animal, reasons, suggestion }) => (
          <Link key={animal.id} to="/tasks" className="flex items-center gap-3 rounded-xl border bg-card p-3">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium">{suggestion} with {animal.name}</p>
              <p className="text-xs text-muted-foreground">Note: {animal.stress_level !== "none" && animal.stress_notes ? animal.stress_notes : reasons[0]}</p>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </Link>
        ))}
        <p className="text-xs text-muted-foreground">Suggestions come from logged data only. Staff instructions and animal restrictions always come first.</p>
      </section>
    </div>
  );
}