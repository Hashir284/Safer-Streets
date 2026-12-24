import bcrypt from 'bcryptjs';
import { json, fail, rateLimit, audit } from '@/lib/api';
import { ensureStore, persist, persistDelete } from '@/lib/store';
import { hashToken } from '@/lib/auth';

export async function POST(req) {
  if (!rateLimit(req, 'reset', 10)) return fail('Too many attempts. Please wait and try again.', 429);
  const body = await req.json().catch(() => ({}));
  const password = String(body.password || '');
  if (password.length < 8) return fail('Password must be at least 8 characters.');
  if (body.password !== body.confirmPassword) return fail('Passwords do not match.');
  const state = await ensureStore(['users', 'tokens']);
  const idx = state.tokens.findIndex((t) => t.kind === 'reset-password' && t.hash === hashToken(body.token || '') && t.expiresAt > Date.now());
  if (idx === -1) return fail('This reset link is invalid or has expired. Request a new one.', 400);
  const user = state.users.find((u) => u._id === state.tokens[idx].userId);
  if (!user) return fail('Account not found.', 404);
  user.passwordHash = bcrypt.hashSync(password, 10);
  user.updatedAt = new Date().toISOString();
  const [used] = state.tokens.splice(idx, 1);
  await persistDelete('tokens', used._id);
  await persist('users', user);
  await audit(state, user, 'auth.password-reset', 'user', user._id, 'Password reset completed');
  return json({ ok: true, message: 'Password updated. You can now sign in.' });
}
