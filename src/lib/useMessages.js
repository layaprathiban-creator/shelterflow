import { useEffect, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

export function useMessages(me) {
  const qc = useQueryClient();
  const msgs = useQuery({
    queryKey: ["Message", me.email],
    refetchInterval: 8000,
    queryFn: async () =>
      (await base44.entities.Message.filter({ $or: [{ from_email: me.email }, { to_email: me.email }] }, { sort: "-created_date", limit: 300 })).items,
  });
  const contacts = useQuery({
    queryKey: ["ShelterContact", me.shelter_id],
    enabled: !!me.shelter_id,
    queryFn: async () => (await base44.entities.ShelterContact.filter({ shelter_id: me.shelter_id }, { limit: 300 })).items,
  });
  const isStaff = me.shelter_role === "staff";
  const profiles = useQuery({
    queryKey: ["VolunteerProfile", me.shelter_id],
    enabled: !!me.shelter_id && isStaff,
    queryFn: async () => (await base44.entities.VolunteerProfile.filter({ shelter_id: me.shelter_id }, { limit: 300 })).items,
  });
  const made = useRef(false);
  const myRole = me.shelter_role === "staff" ? "staff" : "volunteer";
  useEffect(() => {
    if (!contacts.data || made.current || contacts.data.some((c) => c.email === me.email)) return;
    made.current = true;
    base44.entities.ShelterContact.create({ shelter_id: me.shelter_id, email: me.email, name: me.full_name || me.email, role: myRole })
      .then(() => qc.invalidateQueries({ queryKey: ["ShelterContact"] }));
  }, [contacts.data]);

  const messages = msgs.data || [];
  const people = (contacts.data || []).filter((c) => c.email !== me.email && c.role !== myRole);
  if (isStaff) {
    (profiles.data || []).forEach((p) => {
      if (p.email !== me.email && !people.some((x) => x.email === p.email)) people.push({ email: p.email, name: p.name || p.email, role: "volunteer" });
    });
  }
  const map = {};
  messages.forEach((m) => {
    const incoming = m.to_email === me.email;
    const email = incoming ? m.from_email : m.to_email;
    const name = incoming ? m.from_name : m.to_name;
    const c = (map[email] ||= { email, name: name || email, last: m, unread: 0, urgentUnread: 0 });
    if (incoming && !m.read) { c.unread += 1; if (m.urgent) c.urgentUnread += 1; }
  });
  const conversations = Object.values(map).sort((a, b) => new Date(b.last.created_date) - new Date(a.last.created_date));
  return {
    messages, people, conversations,
    unread: conversations.reduce((n, c) => n + c.unread, 0),
    urgentUnread: conversations.reduce((n, c) => n + c.urgentUnread, 0),
    loading: msgs.isLoading,
  };
}