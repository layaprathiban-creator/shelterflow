import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { canHandle, isBehaviorTeam } from '../../shared/handling.ts';

const NOT_WORKABLE = ['adopted', 'foster', 'medical_hold'];

// Claims a task (staff-created open task) or starts an ad-hoc animal task.
// Authorization, positions, duplicate claims and live status are all checked here, not in the browser.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (!user.shelter_id) return Response.json({ error: 'Join a shelter first' }, { status: 403 });

    const input = await req.json();
    const { task_id, animal_id, activity_type, suggested_activity } = input;
    const db = base44.asServiceRole.entities;
    const sid = user.shelter_id;
    const staff = user.shelter_role === 'staff';
    const reject = (message) => Response.json({ ok: false, message });
    const name = user.full_name || user.email;
    const now = new Date().toISOString();
    const profile = (await db.VolunteerProfile.filter({ shelter_id: sid, email: user.email }, { limit: 1 })).items[0];

    // Daily reset: claims left over from earlier days are cleared so every day starts fresh.
    const dayStart = new Date(input.day_start);
    if (!isNaN(dayStart.getTime()) && Math.abs(Date.now() - dayStart.getTime()) < 36 * 3600 * 1000) {
      const cutoff = dayStart.toISOString();
      const stale = (await db.Task.filter({ shelter_id: sid, status: 'claimed', claimed_at: { $lt: cutoff } }, { limit: 100 })).items;
      if (stale.length) {
        await Promise.all(stale.map((t) => db.Task.update(t.id, { status: 'cancelled', cancelled_at: now })));
        const freed = [...new Set(stale.map((t) => t.animal_id).filter(Boolean))];
        await Promise.all(freed.map((id) => db.Animal.update(id, {
          live_status: 'available', active_volunteer_email: '', active_volunteer_name: '', active_since: '',
        })));
      }
    }

    // Limit how many tasks one volunteer can hold at once.
    if (!staff) {
      const mine = (await db.Task.filter({ shelter_id: sid, claimed_by_email: user.email, status: 'claimed' }, { limit: 4 })).items;
      if (mine.length >= 3) return reject('You already have 3 tasks in progress. Finish one before starting another.');
    }

    let task = null;
    let animalId = animal_id;
    let kind = activity_type === 'walk' ? 'walk' : 'enrichment';

    if (task_id) {
      task = await db.Task.get(task_id).catch(() => null);
      if (!task || task.shelter_id !== sid) return reject('This task no longer exists.');
      if (task.status !== 'open') {
        return reject(task.status === 'claimed' ? `${task.claimed_by_name} has already started this task.` : 'This task is no longer open.');
      }
      if (!staff) {
        if (task.assigned_email) {
          if (task.assigned_email !== user.email) return reject('This task is assigned to another volunteer.');
        } else if (task.positions?.length && !task.positions.some((p) => (profile?.positions || []).includes(p))) {
          return reject('This task is for a different volunteer position. Ask staff to update your positions.');
        }
        if (task.requires_trained && !isBehaviorTeam(profile)) return reject('This task is for the behavior team. Please contact staff.');
      }
      animalId = task.animal_id;
      kind = task.activity_type || 'enrichment';
    }

    let animal = null;
    if (animalId) {
      animal = await db.Animal.get(animalId).catch(() => null);
      if (!animal || animal.shelter_id !== sid) return reject('Animal not found.');
      if (NOT_WORKABLE.includes(animal.status)) return reject(`${animal.name} is not available for activities.`);
      if (!canHandle(animal, user, profile)) return reject(`${animal.name} needs staff approval before you can work with them. Please contact staff.`);
      if ((animal.live_status || 'available') !== 'available') return reject(`${animal.name} is not available right now. Please contact staff.`);
      const open = (await db.Task.filter({ animal_id: animalId, status: 'claimed' }, { limit: 10 })).items;
      if (open.length) return reject(`${open[0].claimed_by_name} has already started a task with ${animal.name}.`);
    } else if (!task) {
      return reject('Choose a task or an animal first.');
    }

    let mineId;
    if (task) {
      const fresh = await db.Task.get(task.id);
      if (fresh.status !== 'open') return reject(`${fresh.claimed_by_name || 'Someone'} has already started this task.`);
      await db.Task.update(task.id, { status: 'claimed', claimed_by_email: user.email, claimed_by_name: name, claimed_at: now });
      mineId = task.id;
    } else {
      const created = await db.Task.create({
        shelter_id: sid, animal_id: animal.id, animal_name: animal.name, suggested_activity, activity_type: kind,
        title: `${kind === 'walk' ? 'Walk' : 'Enrichment'} with ${animal.name}`,
        status: 'claimed', claimed_by_email: user.email, claimed_by_name: name, claimed_at: now,
      });
      mineId = created.id;
    }

    // Tie-break: if two people claimed at the same moment, the earliest claim wins and the other is undone.
    const claimedNow = (await db.Task.filter(animalId ? { animal_id: animalId, status: 'claimed' } : { id: mineId }, { limit: 10 })).items;
    const winner = [...claimedNow].sort((a, b) => new Date(a.claimed_at) - new Date(b.claimed_at) || a.id.localeCompare(b.id))[0];
    const lost = animalId ? winner.id !== mineId : winner.claimed_by_email !== user.email;
    if (lost) {
      if (task) await db.Task.update(mineId, { status: 'open', claimed_by_email: '', claimed_by_name: '', claimed_at: null });
      else await db.Task.update(mineId, { status: 'cancelled', cancelled_at: now });
      return reject(`${winner.claimed_by_name} claimed this at the same moment.`);
    }

    if (animal) {
      await db.Animal.update(animal.id, {
        live_status: kind === 'walk' ? 'out_for_walk' : 'in_progress',
        active_volunteer_email: user.email, active_volunteer_name: name, active_since: now,
      });
    }
    return Response.json({ ok: true, task_id: mineId });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}