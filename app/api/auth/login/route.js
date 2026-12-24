import bcrypt from 'bcryptjs';
import { json, fail, rateLimit, cleanString, isEmail, audit } from '@/lib/api';
import { ensureStore, publicUser } from '@/lib/store';
import { signToken, sessionCookie } from '@/lib/auth';
import { ROLE_HOME } from '@/lib/constants';

export async function POST(req) {
  if (!rateLimit(req, 'login', 20)) return fail('Too many sign-in attempts. Please wait a minute and try again.', 429);
  const body = await req.json().catch(() => ({}));
  const email = cleanString(body.email, 120).toLowerCase();
  const password = String(body.password || '');
  if (!isEmail(email) || !password) return fail('Enter your email and password.');
  const state = await ensureStore(['users']);
  const user = state.users.find((u) => u.email === email);
  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    return fail('Invalid email or password. Please check and try again.', 401);
  }
  if (user.status === 'suspended') return fail('Your account is suspended. Contact the administrator.', 403);
  if (user.status === 'pending') return fail('Your account is awaiting administrator approval.', 403);
  await audit(state, user, 'auth.login', 'user', user._id, `${user.role} signed in`);
  const token = signToken({ sub: user._id, role: user.role });
  return json(
    { ok: true, user: publicUser(user), redirect: ROLE_HOME[user.role] || '/', message: `Welcome back, ${user.name.split(' ')[0]}.` },
    200,
    { 'Set-Cookie': sessionCookie(token, body.remember !== false) },
  );
}
