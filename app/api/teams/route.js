import { json, fail, cleanString, requireRole, currentUser, audit } from '@/lib/api';
import { ensureStore, persist, uid } from '@/lib/store';

export async function GET(req) {
  const state = await ensureStore();
  const teams = state.fieldTeams.map((t) => ({
    ...t,
    leadName: state.users.find((u) => u._id === t.leadUserId)?.name || '—',
    activeAssignments: state.reports.filter((r) => r.assignedTeamId === t._id && !['Resolved', 'Rejected', 'Duplicate'].includes(r.status)).length,
    resolved: state.reports.filter((r) => r.assignedTeamId === t._id && r.status === 'Resolved').length,
  }));
  return json({ ok: true, teams });
}

export async function POST(req) {
  const { state, user, error } = await requireRole(req, ['admin']);
  if (error) return error;
  const body = await req.json().catch(() => ({}));
  const name = cleanString(body.name, 80);
  if (name.length < 3) return fail('Enter a team name.');
  const team = {
    _id: uid('team'), name, leadUserId: body.leadUserId || null, memberIds: body.leadUserId ? [body.leadUserId] : [],
    areas: Array.isArray(body.areas) ? body.areas.slice(0, 10) : [],
    specialties: Array.isArray(body.specialties) ? body.specialties.slice(0, 10) : [],
    status: 'active', phone: cleanString(body.phone, 30), createdAt: new Date().toISOString(),
  };
  state.fieldTeams.push(team);
  await persist('fieldTeams', team);
  await audit(state, user, 'team.create', 'fieldTeam', team._id, name);
  return json({ ok: true, team, message: `Field team "${name}" created.` }, 201);
}
