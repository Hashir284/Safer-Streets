import { json, currentUser } from '@/lib/api';
import { publicUser, dataMode } from '@/lib/store';

export async function GET(req) {
  const { state, user } = await currentUser(req);
  const unread = user ? state.notifications.filter((n) => n.userId === user._id && !n.read).length : 0;
  return json({ ok: true, user: publicUser(user), unreadNotifications: unread, dataMode: dataMode() });
}

export async function PATCH(req) {
  const { state, user } = await currentUser(req);
  if (!user) return json({ ok: false, error: 'Please sign in.' }, 401);
  const body = await req.json().catch(() => ({}));
  const { cleanString, audit } = await import('@/lib/api');
  const { persist } = await import('@/lib/store');
  if (body.name) user.name = cleanString(body.name, 80);
  if (body.phone !== undefined) user.phone = cleanString(body.phone, 30);
  if (body.area) user.area = cleanString(body.area, 60);
  user.updatedAt = new Date().toISOString();
  await persist('users', user);
  await audit(state, user, 'profile.update', 'user', user._id, 'Profile updated');
  return json({ ok: true, user: publicUser(user), message: 'Profile updated successfully.' });
}
