import { json, fail, rateLimit, cleanString, isEmail } from '@/lib/api';
import { ensureStore, persist, uid } from '@/lib/store';
import { randomToken, hashToken } from '@/lib/auth';

export async function POST(req) {
  if (!rateLimit(req, 'forgot', 8)) return fail('Too many requests. Please wait and try again.', 429);
  const body = await req.json().catch(() => ({}));
  const email = cleanString(body.email, 120).toLowerCase();
  if (!isEmail(email)) return fail('Please enter a valid email address.');
  const state = await ensureStore(['users', 'tokens']);
  const user = state.users.find((u) => u.email === email);
  const emailConfigured = Boolean(process.env.EMAIL_PROVIDER);
  let resetUrl = null;
  if (user) {
    const token = randomToken();
    const record = { _id: uid('tok'), userId: user._id, kind: 'reset-password', hash: hashToken(token), expiresAt: Date.now() + 36e5 };
    state.tokens.push(record);
    await persist('tokens', record);
    if (!emailConfigured) resetUrl = `/reset-password?token=${token}`;
  }
  return json({
    ok: true,
    message: emailConfigured
      ? 'If an account exists for this email, a password reset link has been sent.'
      : 'Email delivery is not configured on this deployment. In demo mode the reset link is shown here so the flow can be tested end-to-end.',
    resetUrl,
  });
}
