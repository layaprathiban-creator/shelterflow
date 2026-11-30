import React, { useEffect, useState } from "react";
import { format } from "date-fns";
import { base44 } from "@/api/base44Client";
import { useRefresh, useShelterData } from "@/lib/useShelterData";
import { TYPE_LABEL, LOG_TYPES } from "@/lib/constants";
import { canHandle, accessNote } from "@/lib/access";
import { useToast } from "@/components/ui/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { AlertTriangle, Camera, Loader2 } from "lucide-react";
import IncidentReportDialog from "@/components/shared/IncidentReportDialog";

const nowLocal = () => format(new Date(), "yyyy-MM-dd'T'HH:mm");

export default function LogActivityDialog({ open, onOpenChange, me, animals, animal }) {
  const { volunteers } = useShelterData(me.shelter_id);
  const profile = volunteers.find((v) => v.email === me.email);
  const [animalId, setAnimalId] = useState("");
  const [type, setType] = useState("interactive_play");
  const [minutes, setMinutes] = useState("15");
  const [when, setWhen] = useState(nowLocal());
  const [location, setLocation] = useState("outdoor");
  const [walk, setWalk] = useState("");
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState(null);
  const [helpful, setHelpful] = useState(null);
  const [busy, setBusy] = useState(false);
  const [incidentOpen, setIncidentOpen] = useState(false);
  const refresh = useRefresh();
  const { toast } = useToast();
  const target = animals.find((a) => a.id === animalId);

  useEffect(() => { if (open) { setAnimalId(animal?.id || ""); setNotes(""); setWalk(""); setFile(null); setHelpful(null); setWhen(nowLocal()); } }, [open, animal]);
  useEffect(() => { if (type === "walk" && target && target.species !== "dog") setType("interactive_play"); }, [target, type]);

  const fail = (title, description) => { toast({ title, description, variant: "destructive" }); setBusy(false); };

  const submit = async () => {
    setBusy(true);
    let photo_url;
    if (file) photo_url = (await base44.integrations.Core.UploadPrivateFile({ file })).file_uri;
    const logged_at = new Date(when).toISOString();
    const { data } = await base44.functions.invoke("logActivity", {
      animal_id: target.id, type, duration_minutes: Number(minutes) || 0, location, walk_details: type === "walk" ? walk : "",
      notes, ...(helpful !== null && { helpful }), photo_url, logged_at,
    });
    if (!data.ok) return fail(data.title, data.message);
    await refresh();
    setBusy(false);
    onOpenChange(false);
    toast({ title: "Activity logged", description: `${TYPE_LABEL[type]} with ${target.name} saved.` });
  };

  const blocked = animal && !canHandle(animal, me, profile);
  return (
    <>
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle className="font-heading">Log activity</DialogTitle></DialogHeader>
        {blocked ? <p className="text-sm rounded-xl bg-amber-100 text-amber-900 p-3">{accessNote(animal)}</p> : (
          <div className="space-y-3">
            <Select value={animalId} onValueChange={setAnimalId} disabled={!!animal}>
              <SelectTrigger><SelectValue placeholder="Choose animal" /></SelectTrigger>
              <SelectContent>{animals.filter((a) => a.status !== "adopted" && canHandle(a, me, profile)).map((a) => <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>)}</SelectContent>
            </Select>
            <div className="grid grid-cols-2 gap-2">
              <Select value={type} onValueChange={setType}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{LOG_TYPES.filter((k) => k !== "walk" || !target || target.species === "dog").map((k) => <SelectItem key={k} value={k}>{TYPE_LABEL[k]}</SelectItem>)}</SelectContent>
              </Select>
              <Input type="number" min="1" value={minutes} onChange={(e) => setMinutes(e.target.value)} placeholder="Minutes" />
              <Input type="datetime-local" value={when} max={nowLocal()} onChange={(e) => setWhen(e.target.value)} />
              <Select value={location} onValueChange={setLocation}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="indoor">Indoor</SelectItem><SelectItem value="outdoor">Outdoor</SelectItem></SelectContent>
              </Select>
            </div>
            {type === "walk" && <Input placeholder="Walk details (route, leash behavior, bathroom)" value={walk} onChange={(e) => setWalk(e.target.value)} />}
            <Textarea placeholder="Notes (behavior, stress, what they enjoyed)" value={notes} onChange={(e) => setNotes(e.target.value)} />
            <div className="space-y-1.5">
              <p className="text-sm">Did {target?.name || "the animal"} enjoy it?</p>
              <div className="grid grid-cols-2 gap-2">
                <Button type="button" size="sm" variant={helpful === true ? "default" : "outline"} onClick={() => setHelpful(helpful === true ? null : true)}>Enjoyed it</Button>
                <Button type="button" size="sm" variant={helpful === false ? "default" : "outline"} onClick={() => setHelpful(helpful === false ? null : false)}>Did not enjoy</Button>
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm cursor-pointer rounded-lg border border-dashed p-3 hover:bg-secondary/40">
              <Camera className="w-4 h-4" />{file ? file.name : "Add a photo (optional)"}
              <input type="file" accept="image/*" className="hidden" onChange={(e) => setFile(e.target.files?.[0] || null)} />
            </label>
            <p className="text-xs text-muted-foreground">Photos are private and only visible to people in this shelter who are permitted to see this animal. Please avoid uploading faces of people or documents.</p>
            <Button className="w-full" disabled={!animalId || !when || busy} onClick={submit}>
              {busy && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}Save activity
            </Button>
          </div>
        )}
        <div className="mt-3 border-t pt-2">
          <button
            type="button"
            className="w-full flex items-center justify-center gap-2 text-sm font-medium text-destructive py-2"
            onClick={() => { onOpenChange(false); setIncidentOpen(true); }}
          >
            <AlertTriangle className="w-4 h-4" />Report an incident
          </button>
          <p className="text-xs text-muted-foreground text-center">Something went wrong during a visit? Let staff know.</p>
        </div>
      </DialogContent>
    </Dialog>
    <IncidentReportDialog open={incidentOpen} onOpenChange={setIncidentOpen} me={me} animals={animals} animal={animal} />
    </>
  );
}