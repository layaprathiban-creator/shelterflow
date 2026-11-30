import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const norm = (c) => String(c || '').trim().toUpperCase();
function makeCode(len) {
  const bytes = crypto.getRandomValues(new Uint8Array(len));
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join('');
}

// Demonstration data for new shelters: days ago of the latest activity per sample animal.
const DEMO_AGO = { Biscuit: 4, Juniper: 2, Mochi: 1, Pumpkin: 3, Tank: 6, Waffles: 2, Olive: 9 };
const DEMO_VOLS = [['maya@example.com', 'Maya R.'], ['dev@example.com', 'Dev P.'], ['lena@example.com', 'Lena K.']];
const DEMO_TYPES = ['walk', 'play', 'socialization', 'training', 'puzzle'];

// The only place shelter membership and the staff role are granted.
// Joining needs the shelter's code (volunteer code or staff code); the shelter's creator needs none.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    const body = await req.json().catch(() => ({}));
    const db = base44.asServiceRole.entities;
    const reject = (message, extra = {}) => Response.json({ ok: false, message, ...extra });

    const withCodes = async (shelter) => {
      if (shelter.staff_code) return shelter;
      const staff_code = makeCode(8);
      await db.Shelter.update(shelter.id, { staff_code });
      return { ...shelter, staff_code };
    };

    const setMembership = async (shelter, role) => {
      await db.User.update(user.id, { shelter_id: shelter.id, shelter_role: role, shelter_name: shelter.name });
      if (role !== 'volunteer') return;
      const ex = await db.VolunteerProfile.filter({ shelter_id: shelter.id, email: user.email }, { limit: 1 });
      if (!ex.items.length) {
        await base44.entities.VolunteerProfile.create({ shelter_id: shelter.id, email: user.email, name: user.full_name || user.email });
      }
    };

    const action = body.action;

    if (action === 'join') {
      const role = body.role === 'staff' ? 'staff' : 'volunteer';
      const code = norm(body.code);
      // Lock out after 5 wrong codes within 15 minutes.
      const windowOpen = user.join_fail_at && Date.now() - new Date(user.join_fail_at).getTime() < 15 * 60 * 1000;
      const fails = windowOpen ? Number(user.join_fails) || 0 : 0;
      const failOnce = () => db.User.update(user.id, { join_fails: fails + 1, join_fail_at: windowOpen ? user.join_fail_at : new Date().toISOString() });
      if (code && fails >= 5) return reject('Too many wrong codes. Please try again in 15 minutes.');
      let shelter = null;
      if (body.shelter_id) shelter = await db.Shelter.get(String(body.shelter_id)).catch(() => null);
      else if (code) shelter = (await db.Shelter.filter({ [role === 'staff' ? 'staff_code' : 'code']: code }, { limit: 1 })).items[0] || null;
      if (!shelter) {
        if (code) await failOnce();
        return reject(code ? 'No shelter found with that code.' : 'Shelter not found.');
      }

      const owner = shelter.created_by_id === user.id;
      if (!owner) {
        if (!code) return reject('Enter the code to join this shelter.', { needs_code: true });
        const expected = role === 'staff' ? shelter.staff_code : shelter.code;
        if (!expected || norm(expected) !== code) {
          await failOnce();
          return reject(role === 'staff' ? 'That staff code is not correct.' : 'That join code is not correct.');
        }
      } else {
        shelter = await withCodes(shelter);
      }
      await setMembership(shelter, role);
      return Response.json({ ok: true });
    }

    if (action === 'create') {
      const name = String(body.name || '').trim().slice(0, 120);
      if (!name) return reject('Enter a shelter name.');
      const types = (Array.isArray(body.animal_types) ? body.animal_types : []).filter((t) => ['dog', 'cat', 'rabbit', 'other'].includes(t));
      // Created with the caller's own token so the caller is recorded as the shelter's owner.
      const shelter = await base44.entities.Shelter.create({
        name, location: String(body.location || '').trim().slice(0, 120), animal_types: types, code: makeCode(6), staff_code: makeCode(8),
      });
      await setMembership(shelter, 'staff');
      return Response.json({ ok: true, shelter_id: shelter.id });
    }

    if (action === 'leave') {
      await db.User.update(user.id, { shelter_id: null, shelter_role: null, shelter_name: null });
      return Response.json({ ok: true });
    }

    if (action === 'codes') {
      if (user.shelter_role !== 'staff' || !user.shelter_id) return reject('Only staff can see the shelter codes.');
      const found = await db.Shelter.get(user.shelter_id).catch(() => null);
      if (!found) return reject('Shelter not found.');
      const shelter = await withCodes(found);
      return Response.json({ ok: true, code: shelter.code, staff_code: shelter.staff_code });
    }

    if (action === 'seed_activities') {
      const shelter = user.shelter_id ? await db.Shelter.get(user.shelter_id).catch(() => null) : null;
      if (!shelter || shelter.created_by_id !== user.id) return reject('Only the shelter owner can add sample data.');
      const existing = await db.Activity.filter({ shelter_id: shelter.id }, { limit: 1 });
      if (existing.items.length) return Response.json({ ok: true });
      const animals = (await db.Animal.filter({ shelter_id: shelter.id, is_demo: true }, { limit: 50 })).items;
      const acts = [];
      animals.forEach((an, i) => {
        const ago = DEMO_AGO[an.name];
        if (ago == null) return;
        const [email, vname] = DEMO_VOLS[i % 3];
        [ago, ago + 3].forEach((d, k) => acts.push({
          shelter_id: shelter.id, animal_id: an.id, animal_name: an.name, volunteer_email: email, volunteer_name: vname,
          type: DEMO_TYPES[(i + k) % 5], duration_minutes: 15 + ((i * 7 + k * 10) % 30),
          notes: k === 0 ? 'Settled in well.' : '', logged_at: new Date(Date.now() - d * 864e5).toISOString(),
        }));
      });
      if (acts.length) await db.Activity.bulkCreate(acts);
      return Response.json({ ok: true });
    }

    return Response.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}