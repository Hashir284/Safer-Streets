import { json, fail, cleanString, requireRole, audit } from '@/lib/api';
import { ensureStore, persist, uid } from '@/lib/store';

export async function GET() {
  const state = await ensureStore();
  const areas = state.areas.map((a) => ({
    ...a,
    reportCount: state.reports.filter((r) => r.area === a.name).length,
    openCount: state.reports.filter((r) => r.area === a.name && !['Resolved', 'Rejected', 'Duplicate'].includes(r.status)).length,
    resolvedCount: state.reports.filter((r) => r.area === a.name && r.status === 'Resolved').length,
  }));
  return json({ ok: true, areas });
}

export async function POST(req) {
  const { state, user, error } = await requireRole(req, ['admin']);
  if (error) return error;
  const body = await req.json().catch(() => ({}));
  const name = cleanString(body.name, 60);
  const lat = Number(body.lat); const lng = Number(body.lng);
  if (name.length < 2) return fail('Enter an area name.');
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return fail('Enter valid latitude and longitude.');
  if (state.areas.some((a) => a.name.toLowerCase() === name.toLowerCase())) return fail('This area already exists.', 409);
  const area = { _id: uid('area'), name, lat, lng, description: cleanString(body.description, 240) || `${name} — Karachi`, createdAt: new Date().toISOString() };
  state.areas.push(area);
  await persist('areas', area);
  await audit(state, user, 'area.create', 'area', area._id, name);
  return json({ ok: true, area, message: `Area "${name}" added.` }, 201);
}
