import bcrypt from 'bcryptjs';
import { json, fail, rateLimit, cleanString, isEmail, audit } from '@/lib/api';
import { ensureStore, persist, uid, publicUser } from '@/lib/store';
import { signToken, sessionCookie, randomToken, hashToken } from '@/lib/auth';
import { ROLE_HOME } from '@/lib/constants';

export async function POST(req) {
  if (!rateLimit(req, 'register', 10)) return fail('Too many attempts. Please wait a minute and try again.', 429);
  const body = await req.json().catch(() => ({}));
  const name = cleanString(body.name, 80);
  const email = cleanString(body.email, 120).toLowerCase();
  const phone = cleanString(body.phone, 30);
  const password = String(body.password || '');
  if (name.length < 2) return fail('Please enter your full name.');
  if (!isEmail(email)) return fail('Please enter a valid email address.');
  if (password.length < 8) return fail('Password must be at least 8 characters.');
  if (body.password !== body.confirmPassword) return fail('Passwords do not match.');
  if (!body.terms) return fail('Please accept the Terms & Conditions to continue.');

  const state = await ensureStore(['users', 'tokens']);
  if (state.users.some((u) => u.email === email)) return fail('An account with this email already exists. Please sign in.', 409);

  // Public registration ALWAYS creates a Citizen account. Authority and
  // Field Team roles are provisioned/approved by administrators only.
  const user = {
    _id: uid('u'), name, email, phone, role: 'citizen', status: 'active',
    emailVerified: false, area: cleanString(body.area, 60) || 'Clifton', teamId: null,
    passwordHash: bcrypt.hashSync(password, 10),
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  };
  state.users.push(user);
  const profile = { _id: uid('cp'), userId: user._id, area: user.area, savedLocationIds: [], createdAt: user.createdAt };
  state.citizenProfiles.push(profile);
  const verifyToken = randomToken();
  state.tokens.push({ _id: uid('tok'), userId: user._id, kind: 'verify-email', hash: hashToken(verifyToken), expiresAt: Date.now() + 864e5 });
  const saved = await persist('users', user);
  if (!saved) {
    // Unique-email race across instances: never fake a successful signup.
    state.users = state.users.filter((u) => u._id !== user._id);
    state.citizenProfiles = state.citizenProfiles.filter((c) => c.userId !== user._id);
    state.tokens = state.tokens.filter((t) => t.userId !== user._id);
    return fail('An account with this email already exists. Please sign in.', 409);
  }
  await persist('citizenProfiles', profile);
  await persist('tokens', state.tokens[state.tokens.length - 1]);
  await audit(state, user, 'auth.register', 'user', user._id, `Citizen registered: ${email}`);

  const emailConfigured = Boolean(process.env.EMAIL_PROVIDER);
  const token = signToken({ sub: user._id, role: user.role });
  return json({
    ok: true, user: publicUser(user), redirect: ROLE_HOME.citizen,
    message: emailConfigured
      ? 'Account created. A verification email has been sent.'
      : 'Account created. Email delivery is not configured on this deployment, so verify using the link shown here (demo mode).',
    verifyUrl: emailConfigured ? null : `/verify-email?token=${verifyToken}`,
  }, 201, { 'Set-Cookie': sessionCookie(token) });
}
