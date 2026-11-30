import React, { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { base44 } from "@/api/base44Client";
import { useRefresh } from "@/lib/useShelterData";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertTriangle } from "lucide-react";
import PrivateImage from "@/components/shared/PrivateImage";

const KIND = { message: "Message", concern: "Concern", urgent: "Urgent" };

export default function ReportCard({ r, me }) {
  const [status, setStatus] = useState(r.status || "new");
  const [reply, setReply] = useState(r.staff_response || "");
  const refresh = useRefresh();
  const { toast } = useToast();
  const save = async () => {
    await base44.entities.Report.update(r.id, { status, staff_response: reply, responded_by: me.full_name });
    await refresh();
    toast({ title: "Report updated" });
  };
  return (
    <div className={`rounded-xl border p-3 space-y-2 ${r.kind === "urgent" && status !== "resolved" ? "border-destructive bg-destructive/5" : "bg-card"}`}>
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        {r.kind === "urgent" && <AlertTriangle className="w-4 h-4 text-destructive" />}
        <b className={r.kind === "urgent" ? "text-destructive" : ""}>{KIND[r.kind]}</b>
        <span>· {r.from_name || r.from_email}{r.animal_name && ` · ${r.animal_name}`} · {formatDistanceToNow(new Date(r.created_date), { addSuffix: true })}</span>
      </div>
      <p className="text-sm whitespace-pre-line">{r.body}</p>
      {r.photo_url && <PrivateImage src={r.photo_url} alt="Incident photo" className="w-24 h-24 rounded-lg object-cover" link title="Open photo" />}
      <Textarea placeholder="Respond to volunteer" value={reply} onChange={(e) => setReply(e.target.value)} />
      <div className="flex gap-2">
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="new">New</SelectItem><SelectItem value="in_review">In review</SelectItem><SelectItem value="resolved">Resolved</SelectItem>
          </SelectContent>
        </Select>
        <Button className="flex-1" onClick={save}>Save</Button>
      </div>
    </div>
  );
}