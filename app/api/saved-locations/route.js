import { json, fail, cleanString, requireRole } from '@/lib/api';
import { persist, persistDelete, uid } from '@/lib/store';

export async function GET(req) {
  const { state, user, error } = await requireRole(req, null);
  if (error) return error;
  return json({ ok: true, locations: state.savedLocations.filter((l) => l.userId === user._id) });
}

export async function POST(req) {
  const { state, user, error } = await requireRole(req, null);
  if (error) return error;
  const body = await req.json().catch(() => ({}));
  const label = cleanString(body.label, 80);
  const lat = Number(body.lat); const lng = Number(body.lng);
  if (label.length < 2) return fail('Give this location a label, e.g. "Home".');
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return fail('Pin the location or choose an area first.');
  const location = {
    _id: uid('sl'), userId: user._id, label, area: cleanString(body.area, 60),
    lat, lng, note: cleanString(body.note, 200), createdAt: new Date().toISOString(),
  };
  state.savedLocations.unshift(location);
  await persist('savedLocations', location);
  return json({ ok: true, location, message: `"${label}" saved to your locations.` }, 201);
}

export async function DELETE(req) {
  const { state, user, error } = await requireRole(req, null);
  if (error) return error;
  const url = new URL(req.url);
  const id = url.searchParams.get('id');
  const idx = state.savedLocations.findIndex((l) => l._id === id && l.userId === user._id);
  if (idx === -1) return fail('Saved location not found.', 404);
  const [removed] = state.savedLocations.splice(idx, 1);
  await persistDelete('savedLocations', removed._id);
  return json({ ok: true, message: `"${removed.label}" removed.` });
}
