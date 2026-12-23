import { json, fail, requireRole } from '@/lib/api';
import { persist } from '@/lib/store';

export async function GET(req) {
  const { state, user, error } = await requireRole(req, null);
  if (error) return error;
  const items = state.notifications
    .filter((n) => n.userId === user._id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return json({ ok: true, notifications: items, unread: items.filter((n) => !n.read).length });
}

export async function PATCH(req) {
  const { state, user, error } = await requireRole(req, null);
  if (error) return error;
  const body = await req.json().catch(() => ({}));
  const mine = state.notifications.filter((n) => n.userId === user._id);
  if (body.all) {
    for (const n of mine) { n.read = true; await persist('notifications', n); }
    return json({ ok: true, message: 'All notifications marked as read.' });
  }
  const target = mine.find((n) => n._id === body.id);
  if (!target) return fail('Notification not found.', 404);
  target.read = true;
  await persist('notifications', target);
  return json({ ok: true, message: 'Notification marked as read.' });
}
