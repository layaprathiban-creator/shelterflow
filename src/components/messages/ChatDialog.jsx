import React, { useEffect, useRef, useState } from "react";
import { timeAgo } from "@/lib/timeAgo";
import { Loader2, Send, ArrowLeft, Camera, X, AlertTriangle } from "lucide-react";
import PrivateImage from "@/components/shared/PrivateImage";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { useRefresh } from "@/lib/useShelterData";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export default function ChatDialog({ other, me, messages, onClose }) {
  const refresh = useRefresh();
  const [body, setBody] = useState("");
  const [urgent, setUrgent] = useState(false);
  const [busy, setBusy] = useState(false);
  const end = useRef(null);
  const fileRef = useRef(null);
  const [photo, setPhoto] = useState(null);
  const preview = React.useMemo(() => (photo ? URL.createObjectURL(photo) : null), [photo]);
  // Full history with this person, even when it falls outside the recently loaded messages
  const history = useQuery({
    queryKey: ["Message", "thread", me.email, other?.email],
    enabled: !!other,
    queryFn: async () => (await base44.entities.Message.filter(
      { $or: [{ from_email: me.email, to_email: other.email }, { from_email: other.email, to_email: me.email }] },
      { sort: "-created_date", limit: 500 }
    )).items,
  });
  const thread = React.useMemo(() => {
    if (!other) return [];
    const byId = new Map();
    [...messages, ...(history.data || [])].forEach((m) => byId.set(m.id, m));
    return [...byId.values()]
      .filter((m) => m.from_email === other.email || m.to_email === other.email)
      .sort((a, b) => new Date(a.created_date) - new Date(b.created_date));
  }, [messages, history.data, other?.email]);
  const unread = thread.filter((m) => m.to_email === me.email && !m.read);

  useEffect(() => {
    if (!unread.length) return;
    Promise.all(unread.map((m) => base44.entities.Message.update(m.id, { read: true }))).then(refresh);
  }, [unread.length, other?.email]);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [thread.length, other?.email]);

  const send = async () => {
    if (!body.trim() && !photo) return;
    setBusy(true);
    let photo_url;
    if (photo) photo_url = (await base44.integrations.Core.UploadPrivateFile({ file: photo })).file_uri;
    await base44.functions.invoke("sendMessage", { to_email: other.email, body: body.trim(), photo_url, urgent });
    setBody(""); setUrgent(false); setPhoto(null);
    await refresh();
    setBusy(false);
  };

  return (
    !other ? null : (
    <div className="fixed inset-0 z-50 flex flex-col bg-background">
      <div className="flex items-center gap-2 border-b px-3 py-2">
        <Button size="icon" variant="ghost" onClick={onClose} aria-label="Back"><ArrowLeft className="w-6 h-6 text-[#1e3a5f]" strokeWidth={1} /></Button>
        <h2 className="font-heading text-lg font-semibold truncate">{other.name}</h2>
      </div>
      <div className="mx-auto flex w-full max-w-3xl flex-1 min-h-0 flex-col gap-3 p-3">
        <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
          {thread.length === 0 && <p className="text-sm text-muted-foreground">No messages yet. Say hello.</p>}
          {thread.map((m) => {
            const mine = m.from_email === me.email;
            return (
              <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[78%] w-fit rounded-[18px] px-3.5 py-1.5 text-[15px] leading-snug ${mine ? "bg-[hsl(213,50%,45%)] text-white rounded-br-md" : "bg-primary/60 text-foreground rounded-bl-md"} ${m.urgent ? "ring-1 ring-destructive" : ""}`}>
                  {m.urgent && <p className="text-[11px] font-bold uppercase text-destructive bg-background rounded px-1 mb-1 w-fit">Urgent</p>}
                  {m.photo_url && <PrivateImage src={m.photo_url} alt="Shared photo" className="rounded-xl mb-1 max-h-60 w-full object-cover" />}
                  {m.body && <p className="whitespace-pre-wrap">{m.body}</p>}
                  <p className="text-[10px] opacity-60 mt-0.5 text-right">{timeAgo(m.created_date)}</p>
                </div>
              </div>
            );
          })}
          <div ref={end} />
        </div>
        <div className="space-y-2">
          <Textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write a message" rows={2} />
          {preview && (
            <div className="relative w-20">
              <img src={preview} alt="Selected" className="h-20 w-20 rounded-lg object-cover" />
              <button onClick={() => setPhoto(null)} aria-label="Remove photo" className="absolute -right-1.5 -top-1.5 rounded-full bg-background border p-0.5"><X className="w-3.5 h-3.5" /></button>
            </div>
          )}
          <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => { setPhoto(e.target.files?.[0] || null); e.target.value = ""; }} />
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Button type="button" size="sm" variant="outline" onClick={() => fileRef.current?.click()} aria-label="Take photo"><Camera className="w-4 h-4 mr-1" />Photo</Button>
              <Button type="button" size="sm" variant={urgent ? "destructive" : "outline"} onClick={() => setUrgent(!urgent)} aria-pressed={urgent}><AlertTriangle className="w-4 h-4 mr-1" />Urgent</Button>
            </div>
            <Button size="sm" onClick={send} disabled={busy || (!body.trim() && !photo)}>
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4 mr-1" />}Send
            </Button>
          </div>
        </div>
      </div>
    </div>
    )
  );
}