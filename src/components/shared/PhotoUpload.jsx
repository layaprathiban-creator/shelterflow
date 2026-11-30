import React, { useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useRefresh } from "@/lib/useShelterData";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { Camera, Loader2 } from "lucide-react";

export default function PhotoUpload({ me, animal }) {
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);
  const refresh = useRefresh();
  const { toast } = useToast();

  const onFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setBusy(true);
    for (const file of files) {
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
      await base44.entities.AnimalPhoto.create({
        shelter_id: me.shelter_id, animal_id: animal.id, animal_name: animal.name, url: file_uri,
        uploaded_by_name: me.full_name, uploaded_by_email: me.email,
      });
      if (!animal.photo_url) await base44.entities.Animal.update(animal.id, { photo_url: file_uri });
    }
    await refresh();
    setBusy(false);
    e.target.value = "";
    toast({ title: "Photos uploaded", description: `${files.length} added to ${animal.name}'s profile.` });
  };

  return (
    <>
      <input ref={ref} type="file" accept="image/*" multiple className="hidden" onChange={onFiles} />
      <Button variant="outline" className="w-full" disabled={busy} onClick={() => ref.current?.click()}>
        {busy ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Camera className="w-4 h-4 mr-2" />}Upload photos of {animal.name}
      </Button>
      <p className="text-xs text-muted-foreground mt-1">Photos are private and only visible to people in this shelter who are permitted to see this animal. Please avoid uploading faces of people or documents.</p>
    </>
  );
}