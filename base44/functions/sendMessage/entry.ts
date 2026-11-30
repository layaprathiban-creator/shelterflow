import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Sends a message. The sender is always the signed-in user and the recipient must belong to the sender's shelter.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (!user.shelter_id) return Response.json({ error: 'Join a shelter first' }, { status: 403 });

    const input = await req.json().catch(() => ({}));
    const to = String(input.to_email || '').trim();
    const text = String(input.body || '').trim().slice(0, 5000);
    const photo = input.photo_url ? String(input.photo_url).slice(0, 500) : undefined;
    if (!to || to === user.email) return Response.json({ error: 'Choose a recipient' }, { status: 400 });
    if (!text && !photo) return Response.json({ error: 'Message is empty' }, { status: 400 });
    if (photo && /^\s*(javascript|data|file|vbscript):/i.test(photo)) return Response.json({ error: 'Invalid photo' }, { status: 400 });

    const db = base44.asServiceRole.entities;
    const sid = user.shelter_id;
    // Rate limit: 30 messages and 5 urgent messages per 10 minutes per sender.
    const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    const recent = (await db.Message.filter({ from_email: user.email, created_date: { $gte: since } }, { limit: 31 })).items;
    if (recent.length >= 30) return Response.json({ error: 'You are sending messages too quickly. Please wait a few minutes.' }, { status: 429 });
    if (input.urgent && recent.filter((m) => m.urgent).length >= 5) return Response.json({ error: 'Too many urgent messages. Please wait a few minutes.' }, { status: 429 });
    const contact = (await db.ShelterContact.filter({ shelter_id: sid, email: to }, { limit: 1 })).items[0]
      || (await db.VolunteerProfile.filter({ shelter_id: sid, email: to }, { limit: 1 })).items[0];
    if (!contact) return Response.json({ error: 'That person is not in your shelter' }, { status: 403 });

    await db.Message.create({
      shelter_id: sid, from_email: user.email, from_name: user.full_name || user.email,
      to_email: to, to_name: contact.name || to, body: text, photo_url: photo, urgent: !!input.urgent, read: false,
    });
    return Response.json({ ok: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}