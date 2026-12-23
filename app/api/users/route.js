import bcrypt from 'bcryptjs';
import { json, fail, cleanString, isEmail, requireRole, audit, notify } from '@/lib/api';
import { persist, uid, publicUser } from '@/lib/store';
import { ROLES } from '@/lib/constants';

export async function GET(req) {
  const { state, error } = await requireRole(req, ['admin', 'authority']);
  if (error) return error;
  const url = new URL(req.url);
  const role = url.searchParams.get('role');
  const q = (url.searchParams.get('q') || '').toLowerCase();
  let users = state.users;
  if (role && role !== 'all') users = users.filter((u) => u.role === role);
  if (q) users = users.filter((u) => `${u.name} ${u.email} ${u.area}`.toLowerCase().includes(q));
  return json({ ok: true, users: users.map(publicUser) });
}

/** Admin provisions Authority / Field Team accounts (never public registration). */
export async function POST(req) {
  const { state, user, error } = await requireRole(req, ['admin']);
  if (error) return error;
  const body = await req.json().catch(() => ({}));
  const name = cleanString(body.name, 80);
  const email = cleanString(body.email, 120).toLowerCase();
  const role = cleanString(body.role, 30);
  const password = String(body.password || '');
  if (name.length < 2) return fail('Enter the full name.');
  if (!isEmail(email)) return fail('Enter a valid email.');
  if (!ROLES.includes(role)) return fail('Choose a valid role.');
  if (password.length < 8) return fail('Temporary password must be at least 8 characters.');
  if (state.users.some((u) => u.email === email)) return fail('An account with this email already exists.', 409);
  const created = {
    _id: uid('u'), name, email, phone: cleanString(body.phone, 30), role,
    status: body.pending ? 'pending' : 'active', emailVerified: false,
    area: cleanString(body.area, 60) || 'Clifton', teamId: body.teamId || null,
    passwordHash: bcrypt.hashSync(password, 10),
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  };
  state.users.push(created);
  await persist('users', created);
  await audit(state, user, 'user.create', 'user', created._id, `${role} account created for ${email}`);
  return json({ ok: true, user: publicUser(created), message: `${name} created as ${role}. Share the temporary password securely.` }, 201);
}
