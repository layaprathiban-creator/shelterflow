import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { canHandle } from '../../shared/handling.ts';

const TYPES = ['changed_toys', 'interactive_play', 'treat_dispenser', 'other_enrichment', 'walk', 'fed', 'training', 'play', 'socialization', 'grooming', 'puzzle', 'quiet_time', 'enrichment_toy', 'other'];
const ACTIVE_STATES = ['in_progress', 'out_for_walk'];
const HOLD_STATES = ['unavailable', 'needs_review'];

// Logs an activity. Handling permission, live status and duplicate-claim checks run here, and the
// volunteer identity always comes from the signed-in user.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (!user.shelter_id) return Response.json({ error: 'Join a shelter first' }, { status: 403 });

    const input = await req.json().catch(() => ({}));
    const reject = (title, message) => Response.json({ ok: false, title, message });
    if (!TYPES.includes(input.type)) return Response.json({ error: 'Invalid activity type' }, { status: 400 });
    const loggedAt = new Date(input.logged_at);
    if (isNaN(loggedAt.getTime()) || loggedAt.getTime() > Date.now() + 5 * 60 * 1000) return Response.json({ error: 'Invalid time' }, { status: 400 });

    if (input.photo_url && /^\s*(javascript|data|file|vbscript):/i.test(String(input.photo_url))) return Response.json({ error: 'Invalid photo' }, { status: 400 });

    const db = base44.asServiceRole.entities;
    const sid = user.shelter_id;
    // Rate limit: 60 activity logs per hour per volunteer.
    const hourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const recentLogs = (await db.Activity.filter({ volunteer_email: user.email, created_date: { $gte: hourAgo } }, { limit: 61 })).items;
    if (recentLogs.length >= 60) return Response.json({ error: 'Too many activities logged. Please try again later.' }, { status: 429 });
    const animal = input.animal_id ? await db.Animal.get(String(input.animal_id)).catch(() => null) : null;
    if (!animal || animal.shelter_id !== sid) return reject('Animal not found', 'That animal is not in your shelter.');

    const profile = (await db.VolunteerProfile.filter({ shelter_id: sid, email: user.email }, { limit: 1 })).items[0];
    if (!canHandle(animal, user, profile)) return reject('Not authorized', `${animal.name} needs staff approval before you can work with them. Please contact staff.`);
    const live = animal.live_status || 'available';
    if (HOLD_STATES.includes(live)) return reject('Animal unavailable', `${animal.name} is not available for activities right now. Please contact staff.`);
    const claimed = (await db.Task.filter({ animal_id: animal.id, status: 'claimed' }, { limit: 10 })).items;
    const other = claimed.find((t) => t.claimed_by_email !== user.email);
    if (other) return reject('Already in progress', `${other.claimed_by_name} is already working with ${animal.name}.`);

    const isWalk = input.type === 'walk';
    await db.Activity.create({
      shelter_id: sid, animal_id: animal.id, animal_name: animal.name,
      volunteer_email: user.email, volunteer_name: user.full_name || user.email,
      type: input.type, duration_minutes: Math.min(Math.max(Number(input.duration_minutes) || 0, 0), 1440),
      location: input.location === 'indoor' ? 'indoor' : 'outdoor',
      walk_details: isWalk ? String(input.walk_details || '').slice(0, 2000) : '',
      notes: String(input.notes || '').slice(0, 5000),
      ...(typeof input.helpful === 'boolean' && { helpful: input.helpful }),
      photo_url: input.photo_url ? String(input.photo_url).slice(0, 500) : undefined,
      logged_at: loggedAt.toISOString(),
    });

    const now = new Date().toISOString();
    await Promise.all(claimed.map((t) => db.Task.update(t.id, { status: 'completed', completed_at: now })));
    const patch = { last_enrichment_at: loggedAt.toISOString() };
    if (ACTIVE_STATES.includes(live)) Object.assign(patch, { live_status: 'available', active_volunteer_email: '', active_volunteer_name: '', active_since: '' });
    if (input.photo_url && !animal.photo_url) patch.photo_url = String(input.photo_url).slice(0, 500);
    await db.Animal.update(animal.id, patch);
    return Response.json({ ok: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}