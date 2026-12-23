import { json, fail, cleanString, requireRole, audit, notify } from '@/lib/api';
import { persist, publicUser } from '@/lib/store';
import { ROLES } from '@/lib/constants';

export async function PATCH(req, { params }) {
  const { id } = await params;
  const { state, user, error } = await requireRole(req, ['admin']);
  if (error) return error;
  const target = state.users.find((u) => u._id === id);
  if (!target) return fail('User not found.', 404);
  if (target._id === user._id && req.method === 'PATCH') {
    const bodyPeek = await req.clone().json().catch(() => ({}));
    if (bodyPeek.status === 'suspended' || (bodyPeek.role && bodyPeek.role !== 'admin')) {
      return fail('You cannot suspend or demote your own admin account.');
    }
  }
  const body = await req.json().catch(() => ({}));
  if (body.status && ['active', 'suspended', 'pending'].includes(body.status)) target.status = body.status;
  if (body.role && ROLES.includes(body.role)) target.role = body.role;
  if (body.area) target.area = cleanString(body.area, 60);
  if (body.teamId !== undefined) target.teamId = body.teamId || null;
  target.updatedAt = new Date().toISOString();
  await persist('users', target);
  await audit(state, user, 'user.update', 'user', target._id, `status=${target.status} role=${target.role}`);
  await notify(state, target._id, 'Account updated', `Your SafeRoute account is now ${target.status} with role ${target.role}.`, 'system');
  return json({ ok: true, user: publicUser(target), message: `${target.name} updated (${target.role}, ${target.status}).` });
}
