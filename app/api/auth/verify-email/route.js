import { json, fail, audit } from '@/lib/api';
import { ensureStore, persist, persistDelete } from '@/lib/store';
import { hashToken } from '@/lib/auth';

export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  const state = await ensureStore(['users', 'tokens']);
  const idx = state.tokens.findIndex((t) => t.kind === 'verify-email' && t.hash === hashToken(body.token || '') && t.expiresAt > Date.now());
  if (idx === -1) return fail('This verification link is invalid or has expired.', 400);
  const user = state.users.find((u) => u._id === state.tokens[idx].userId);
  if (!user) return fail('Account not found.', 404);
  user.emailVerified = true;
  const [used] = state.tokens.splice(idx, 1);
  await persistDelete('tokens', used._id);
  await persist('users', user);
  await audit(state, user, 'auth.email-verified', 'user', user._id, 'Email verified');
  return json({ ok: true, message: 'Email verified successfully. Welcome to SafeRoute Karachi.' });
}
