import React, { useState } from "react";
import { Link, useOutletContext, useParams } from "react-router-dom";
import { useShelterData } from "@/lib/useShelterData";
import { STATUS_LABEL, STATUS_STYLE, HOLD_STATES, liveOf } from "@/lib/constants";
import { canHandle, accessNote, LEVEL_LABEL } from "@/lib/access";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2 } from "lucide-react";
import AnimalAvatar from "@/components/shared/AnimalAvatar";
import ActivityItem from "@/components/shared/ActivityItem";
import StaffActivityRow from "@/components/staff/StaffActivityRow";
import LiveStatusBadge from "@/components/shared/LiveStatusBadge";
import PrivateImage from "@/components/shared/PrivateImage";
import LogActivityDialog from "@/components/shared/LogActivityDialog";
import PhotoUpload from "@/components/shared/PhotoUpload";
import AnimalEditor from "@/components/staff/AnimalEditor";
import AnimalSummary from "@/components/shared/AnimalSummary";

export default function AnimalDetail() {
  const { id } = useParams();
  const { me } = useOutletContext();
  const { animals, activities, photos: photoRecs, reports, volunteers, loading } = useShelterData(me.shelter_id);
  const [log, setLog] = useState(false);
  if (loading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-primary" /></div>;
  const animal = animals.find((a) => a.id === id);
  if (!animal) return <p className="py-10 text-center text-muted-foreground">Animal not found.</p>;
  const history = activities.filter((a) => a.animal_id === id);
  const urls = [...photoRecs.filter((p) => p.animal_id === id).map((p) => p.url), ...history.filter((a) => a.photo_url).map((a) => a.photo_url)];
  const staff = me.shelter_role === "staff";
  const profile = volunteers.find((v) => v.email === me.email);
  const restricted = !staff && !canHandle(animal, me, profile);
  const photos = restricted ? [] : [...new Set(urls)];
  const held = !staff && HOLD_STATES.includes(liveOf(animal));
  const adopted = animal.status === "adopted";
  return (
    <div className="space-y-5">
      <Link to={staff ? "/animals" : "/tasks"} aria-label="Back" className="inline-block text-[#1e3a5f]"><ArrowLeft className="w-6 h-6" strokeWidth={1} /></Link>
      <div className="flex items-center gap-4">
        <AnimalAvatar animal={restricted ? { ...animal, photo_url: "" } : animal} size="w-20 h-20" />
        <div className="space-y-1"><h1 className="font-heading text-2xl">{animal.name}</h1>
          <p className="text-sm text-muted-foreground">{animal.breed} {animal.age && `· ${animal.age}`}</p>
          <div className="flex flex-wrap gap-1">
            <span className={`text-xs px-2 py-0.5 rounded-full ${STATUS_STYLE[animal.status]}`}>{STATUS_LABEL[animal.status]}</span>
            <LiveStatusBadge animal={animal} />
            {animal.is_demo && <span className="text-xs px-2 py-0.5 rounded-full border text-muted-foreground">Demo data</span>}
          </div></div>
      </div>
      <div className="rounded-2xl border bg-card p-4 space-y-1 text-sm">
        {!restricted && (animal.sex || animal.weight || animal.color) && <p><b>Details:</b> {[animal.sex !== "unknown" && animal.sex, animal.weight, animal.color].filter(Boolean).join(" · ")}</p>}
        {!restricted && animal.fixed != null && <p><b>Spayed/neutered:</b> {animal.fixed ? "Yes" : "No"}</p>}
        {!restricted && animal.house_trained != null && <p><b>House trained:</b> {animal.house_trained ? "Yes" : "No"}</p>}
        {!restricted && animal.good_with?.length > 0 && <p><b>Good with:</b> {animal.good_with.join(", ")}</p>}
        {!restricted && animal.kennel && <p><b>Kennel/room:</b> {animal.kennel}</p>}
        {!restricted && animal.intake_date && <p><b>Intake date:</b> {animal.intake_date}</p>}
        {!restricted && animal.microchip && <p><b>Microchip:</b> {animal.microchip}</p>}
        {!restricted && animal.needs && <p><b>Needs:</b> {animal.needs}</p>}
        {!restricted && animal.care_notes && <p><b>Care notes:</b> {animal.care_notes}</p>}
        {!restricted && animal.stress_level !== "none" && <p><b>Stress/behavior:</b> {animal.stress_level}{animal.stress_notes && ` · ${animal.stress_notes}`}</p>}
        {!restricted && <p><b>Staff priority:</b> {animal.staff_priority}</p>}
        <p><b>Handling:</b> {LEVEL_LABEL[animal.handling_level || "all_volunteers"]}</p>
        {!restricted && animal.dietary_restrictions && <p><b>Dietary restrictions:</b> {animal.dietary_restrictions}</p>}
        {!restricted && animal.preferences && <p><b>Likes/dislikes:</b> {animal.preferences}</p>}
      </div>
      {!restricted && <AnimalSummary animal={animal} history={history} />}
      {restricted && <p className="rounded-xl bg-amber-100 text-amber-900 p-3 text-sm">{accessNote(animal)}</p>}
      {held && !restricted && <p className="rounded-xl bg-amber-100 text-amber-900 p-3 text-sm">{animal.name} is {liveOf(animal) === "needs_review" ? "waiting for staff review" : "temporarily unavailable"}. Please contact staff before any activity.</p>}
      {staff && <AnimalEditor animal={animal} />}
      {!staff && !restricted && !held && !adopted && <Button className="w-full" onClick={() => setLog(true)}>Log activity for {animal.name}</Button>}
      {!restricted && !adopted && <PhotoUpload me={me} animal={animal} />}
      <section className="space-y-2">
        <h2 className="font-heading text-xl">Photos</h2>
        {restricted && <p className="text-sm text-muted-foreground">Photos aren't available for this animal with your current access.</p>}
        {!restricted && photos.length === 0 && <p className="text-sm text-muted-foreground">No photos yet.</p>}
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">{photos.map((u) => (
          <PrivateImage key={u} src={u} alt={animal.name} link title="Open full-size photo" className="aspect-square w-full rounded-lg object-cover" />
        ))}</div>
      </section>
      <section className="space-y-2">
        <h2 className="font-heading text-xl">Enrichment history</h2>
        {restricted && <p className="text-sm text-muted-foreground">Activity history isn't available for this animal with your current access.</p>}
        {!restricted && history.length === 0 && <p className="text-sm text-muted-foreground">No activities recorded yet.</p>}
        {!restricted && history.map((a) => staff ? <StaffActivityRow key={a.id} a={a} me={me} /> : <ActivityItem key={a.id} a={a} hidePhoto={restricted} />)}
      </section>
      <LogActivityDialog open={log} onOpenChange={setLog} me={me} animals={animals} animal={animal} />
    </div>
  );
}