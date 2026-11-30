import React from "react";
import { useShelterData } from "@/lib/useShelterData";
import { canHandle, LEVEL_LABEL } from "@/lib/access";

export default function MyAuthorization({ me }) {
  const { animals, volunteers } = useShelterData(me.shelter_id);
  const profile = volunteers.find((v) => v.email === me.email);
  const list = animals.filter((a) => a.status !== "adopted");
  const blocked = list.filter((a) => !canHandle(a, me, profile));
  return (
    <section className="rounded-2xl border bg-card p-4 space-y-2">
      <h2 className="font-heading text-lg">My authorization</h2>
      <p className="text-sm"><b>Training status:</b> {profile?.trained ? "Trained / behavior team" : "Standard volunteer"}</p>
      <p className="text-sm">You can work with {list.length - blocked.length} of {list.length} animals.</p>
      {blocked.map((a) => <p key={a.id} className="text-xs text-muted-foreground">{a.name}: {LEVEL_LABEL[a.handling_level]}. Contact staff for approval.</p>)}
    </section>
  );
}