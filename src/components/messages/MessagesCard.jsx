import React, { useState } from "react";
import { timeAgo } from "@/lib/timeAgo";
import { MessageSquare, AlertTriangle } from "lucide-react";
import { useMessages } from "@/lib/useMessages";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import ChatDialog from "@/components/messages/ChatDialog";

export default function MessagesCard({ me }) {
  const { messages, people, conversations, unread, urgentUnread } = useMessages(me);
  const [other, setOther] = useState(null);
  const staff = me.shelter_role === "staff";
  return (
    <section className={`rounded-xl border p-3 space-y-2 ${urgentUnread ? "border-destructive bg-destructive/5" : "bg-card"}`}>
      <div className="flex items-center gap-2 font-medium text-sm">
        {urgentUnread ? <AlertTriangle className="w-4 h-4 text-destructive" /> : <MessageSquare className="w-4 h-4 text-primary" />}
        <span className={urgentUnread ? "text-destructive" : ""}>{urgentUnread ? `${urgentUnread} urgent message${urgentUnread > 1 ? "s" : ""}` : "Messages"}</span>
        {unread > 0 && <span className="ml-auto text-xs rounded-full bg-primary text-primary-foreground px-2 py-0.5">{unread} new</span>}
      </div>
      <Select value="" onValueChange={(email) => setOther(people.find((p) => p.email === email))}>
        <SelectTrigger><SelectValue placeholder={staff ? "New message to a volunteer" : "New message to staff"} /></SelectTrigger>
        <SelectContent>
          {people.length === 0 && <p className="text-xs text-muted-foreground p-2">{staff ? "No volunteers have joined your shelter yet." : "No staff members found yet."}</p>}
          {people.map((p) => <SelectItem key={p.email} value={p.email}>{p.name}</SelectItem>)}
        </SelectContent>
      </Select>
      {conversations.slice(0, 3).map((c) => (
        <button key={c.email} onClick={() => setOther({ email: c.email, name: c.name })} className="w-full flex items-center gap-2 rounded-lg border bg-card px-3 py-2 text-left">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{c.name}</p>
            <p className={`text-xs truncate ${c.unread ? "text-foreground font-medium" : "text-muted-foreground"}`}>{c.last.body}</p>
          </div>
          {c.urgentUnread > 0 && <span className="text-[10px] font-bold uppercase bg-destructive text-destructive-foreground rounded px-1.5 py-0.5">Urgent</span>}
          {c.unread > 0 && <span className="w-2 h-2 rounded-full bg-primary shrink-0" />}
          <span className="text-[11px] text-muted-foreground shrink-0">{timeAgo(c.last.created_date)}</span>
        </button>
      ))}
      <ChatDialog other={other} me={me} messages={messages} onClose={() => setOther(null)} />
    </section>
  );
}