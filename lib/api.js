import { NextResponse } from 'next/server';
import { ensureStore, persist, uid, publicUser } from './store.js';
import { getSessionUserId } from './auth.js';

export function json(data, status = 200, headers = {}) {
  return NextResponse.json(data, { status, headers });
}
export function fail(message, status = 400, extra = {}) {
  return NextResponse.json({ ok: false, error: message, ...extra }, { status });
}

const buckets = global.__srkRate || (global.__srkRate = new Map());
export function rateLimit(req, key, limit = 30, windowMs = 60_000) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  const bucketKey = `${key}:${ip}`;
  const now = Date.now();
  const arr = (buckets.get(bucketKey) || []).filter((t) => now - t < windowMs);
  if (arr.length >= limit) return false;
  arr.push(now);
  buckets.set(bucketKey, arr);
  return true;
}

export function cleanString(v, max = 500) {
  if (typeof v !== 'string') return '';
  return v.replace(/[<>\u0000-\u001f]/g, '').trim().slice(0, max);
}
export function isEmail(v) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || ''));
}

export async function currentUser(req) {
  const id = getSessionUserId(req);
  const state = await ensureStore(id ? ['users'] : null);
  if (!id) return { state, user: null };
  const user = state.users.find((u) => u._id === id) || null;
  if (user && user.status === 'suspended') return { state, user: null, suspended: true };
  return { state, user };
}

export async function requireRole(req, roles) {
  const { state, user, suspended } = await currentUser(req);
  if (suspended) return { error: fail('Your account is suspended. Contact the administrator.', 403) };
  if (!user) return { error: fail('Please sign in to continue.', 401) };
  if (roles && !roles.includes(user.role)) return { error: fail('You do not have permission to perform this action.', 403) };
  return { state, user };
}

export async function audit(state, actor, action, entity, entityId, detail) {
  const log = {
    _id: uid('log'), actorId: actor?._id || 'system', actorName: actor?.name || 'System',
    action, entity, entityId, detail, createdAt: new Date().toISOString(),
  };
  state.auditLogs.unshift(log);
  await persist('auditLogs', log);
  return log;
}

export async function notify(state, userId, title, body, kind = 'report', reportId = null) {
  if (!userId) return null;
  const n = {
    _id: uid('n'), userId, title, body, kind, reportId, read: false,
    createdAt: new Date().toISOString(),
  };
  state.notifications.unshift(n);
  await persist('notifications', n);
  return n;
}

export async function notifyRole(state, role, title, body, kind, reportId) {
  const targets = state.users.filter((u) => u.role === role && u.status === 'active');
  for (const t of targets) await notify(state, t._id, title, body, kind, reportId);
}

export function paginate(items, req) {
  const url = new URL(req.url);
  const page = Math.max(1, parseInt(url.searchParams.get('page') || '1', 10));
  const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get('limit') || '50', 10)));
  const total = items.length;
  return {
    items: items.slice((page - 1) * limit, page * limit),
    pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) },
  };
}

export { publicUser };
