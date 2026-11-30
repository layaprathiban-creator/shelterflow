import React, { useEffect, useState } from "react";
import { format } from "date-fns";
import { base44 } from "@/api/base44Client";
import { useRefresh } from "@/lib/useShelterData";
import { TYPE_LABEL, LOG_TYPES } from "@/lib/constants";
import { useToast } from "@/components/ui/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Camera, Loader2 } from "lucide-react";

const nowLocal = () => format(new Date(), "yyyy-MM-dd'T'HH:mm");

export default function IncidentReportDialog({ open, onOpenChange, me, animals, animal }) {
  const [animalId, setAnimalId] = useState("");
  const [type, setType] = useState("interactive_play");
  const [when, setWhen] = useState(nowLocal());
  const [location, setLocation] = useState("outdoor");
  const [detail, setDetail] = useState("");
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const refresh = useRefresh();
  const { toast } = useToast();
  const target = animals.find((a) => a.id === animalId);

  useEffect(() => {
    if (open) { setAnimalId(animal?.id || "none"); setDetail(""); setFile(null); setWhen(nowLocal()); }
  }, [open, animal]);

  const submit = async () => {
    setBusy(true);
    let photo_url;
    if (file) photo_url = (await base44.integrations.Core.UploadPrivateFile({ file })).file_uri;
    const context = [
      `When: ${format(new Date(when), "MMM d, h:mm a")}`,
      `Doing: ${TYPE_LABEL[type]}`,
      `Location: ${location === "indoor" ? "Indoor" : "Outdoor"}`,
    ].join("\n");
    await base44.entities.Report.create({
      shelter_id: me.shelter_id,
      kind: "urgent",
      animal_id: target?.id,
      animal_name: target?.name,
      body: `What happened:\n${detail.trim()}\n\n${context}`,
      from_email: me.email,
      from_name: me.full_name,
      status: "new",
      photo_url,
    });
    await refresh();
    setBusy(false);
    onOpenChange(false);
    toast({ title: "Incident reported", description: "Staff have been notified in Urgent reports." });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle className="font-heading">Report an incident</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <p className="text-sm rounded-xl bg-destructive/10 text-destructive p-3 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
            This goes straight to all staff in Urgent reports. For an emergency, find a staff member now.
          </p>
          <Select value={animalId} onValueChange={setAnimalId}>
            <SelectTrigger><SelectValue placeholder="Choose animal" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="none">No specific animal</SelectItem>
              {animals.filter((a) => a.status !== "adopted").map((a) => <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>)}
            </SelectContent>
          </Select>
          <div className="grid grid-cols-2 gap-2">
            <Select value={type} onValueChange={setType}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{LOG_TYPES.map((k) => <SelectItem key={k} value={k}>{TYPE_LABEL[k]}</SelectItem>)}</SelectContent>
            </Select>
            <Input type="datetime-local" value={when} max={nowLocal()} onChange={(e) => setWhen(e.target.value)} />
            <Select value={location} onValueChange={setLocation}>
              <SelectTrigger className="col-span-2"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="indoor">Indoor</SelectItem><SelectItem value="outdoor">Outdoor</SelectItem></SelectContent>
            </Select>
          </div>
          <Textarea
            className="min-h-[110px]"
            placeholder="What happened? Include as much detail as you can: what you saw, how the animal reacted, anyone involved."
            value={detail}
            onChange={(e) => setDetail(e.target.value)}
          />
          <label className="flex items-center gap-2 text-sm cursor-pointer rounded-lg border border-dashed p-3 hover:bg-secondary/40">
            <Camera className="w-4 h-4" />{file ? file.name : "Add a photo (optional)"}
            <input type="file" accept="image/*" className="hidden" onChange={(e) => setFile(e.target.files?.[0] || null)} />
          </label>
          <p className="text-xs text-muted-foreground">Photos are private and only visible to people in this shelter who are permitted to see this animal. Please avoid uploading faces of people or documents.</p>
          <Button className="w-full" disabled={!detail.trim() || !when || busy} onClick={submit}>
            {busy && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}Send to staff
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}