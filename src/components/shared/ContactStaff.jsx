import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useRefresh } from "@/lib/useShelterData";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MessageSquare, Loader2 } from "lucide-react";

const KINDS = { message: "Message staff", concern: "Report an animal concern", urgent: "Urgent help needed" };
const STATUS = { new: "New", in_review: "In review", resolved: "Resolved" };

export default function ContactStaff({ me, animals = [], animal, reports = [], className }) {
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState("message");
  const [animalId, setAnimalId] = useState(animal?.id || "general");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const refresh = useRefresh();
  const { toast } = useToast();
  const mine = reports.filter((r) => r.from_email === me.email).slice(0, 3);

  const send = async () => {
    setBusy(true);
    const a = animals.find((x) => x.id === animalId);
    await base44.entities.Report.create({
      shelter_id: me.shelter_id, kind, body, from_email: me.email, from_name: me.full_name,
      animal_id: a?.id || "", animal_name: a?.name || "", status: "new",
    });
    await refresh();
    setBusy(false);
    setBody("");
    setOpen(false);
    toast({ title: "Sent to staff", description: "Staff will see it in their reports inbox." });
  };

  return (
    <>
      <Button variant="outline" className={className} onClick={() => setOpen(true)}><MessageSquare className="w-4 h-4 mr-2" />Contact staff</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-heading text-2xl">Contact staff</DialogTitle>
            <DialogDescription>Messages are not monitored continuously. If you need immediate help, follow your shelter's emergency procedure.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Select value={kind} onValueChange={setKind}>
              <SelectTrigger className={kind === "urgent" ? "border-destructive text-destructive" : ""}><SelectValue /></SelectTrigger>
              <SelectContent>{Object.entries(KINDS).map(([k, l]) => <SelectItem key={k} value={k}>{l}</SelectItem>)}</SelectContent>
            </Select>
            <Select value={animalId} onValueChange={setAnimalId}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="general">No specific animal</SelectItem>
                {animals.filter((a) => a.status !== "adopted").map((a) => <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <Textarea placeholder="Short description" value={body} onChange={(e) => setBody(e.target.value)} />
            <Button className="w-full" variant={kind === "urgent" ? "destructive" : "default"} disabled={!body.trim() || busy} onClick={send}>
              {busy && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}{kind === "urgent" ? "Send urgent request" : "Send"}
            </Button>
            {mine.length > 0 && (
              <div className="space-y-2 border-t pt-3">
                <p className="text-sm font-medium">Your recent messages</p>
                {mine.map((r) => (
                  <div key={r.id} className="rounded-lg bg-muted p-2 text-sm">
                    <p className="text-xs text-muted-foreground">{STATUS[r.status]}{r.animal_name && ` · ${r.animal_name}`}</p>
                    <p>{r.body}</p>
                    {r.staff_response && <p className="mt-1 text-primary">Staff: {r.staff_response}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}