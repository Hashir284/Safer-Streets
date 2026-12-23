import { json, fail, cleanString, requireRole, audit } from '@/lib/api';
import { persist } from '@/lib/store';

export async function GET(req) {
  const { state, error } = await requireRole(req, ['admin']);
  if (error) return error;
  return json({
    ok: true,
    settings: state.settings,
    integrations: {
      mongodb: { configured: Boolean(process.env.MONGODB_URI), label: 'MongoDB Atlas (MONGODB_URI)' },
      openrouter: { configured: Boolean(process.env.OPENROUTER_API_KEY), label: 'OpenRouter AI (OPENROUTER_API_KEY)', model: process.env.OPENROUTER_MODEL || 'openai/gpt-4o-mini' },
      cloudinary: { configured: Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY), label: 'Cloudinary media (CLOUDINARY_*)' },
      email: { configured: Boolean(process.env.EMAIL_PROVIDER), label: 'Email provider (EMAIL_PROVIDER)' },
      webPush: { configured: Boolean(process.env.WEB_PUSH_PUBLIC_KEY), label: 'Web Push (WEB_PUSH_*)' },
      osrm: { configured: true, label: 'OSRM routing (public router)' },
      osm: { configured: true, label: 'OpenStreetMap tiles + Leaflet' },
    },
    system: {
      reports: state.reports.length, users: state.users.length,
      notifications: state.notifications.length, auditLogs: state.auditLogs.length,
      aiAnalyses: state.aiAnalyses.length, messages: state.messages.length,
    },
  });
}

export async function PATCH(req) {
  const { state, user, error } = await requireRole(req, ['admin']);
  if (error) return error;
  const body = await req.json().catch(() => ({}));
  const key = cleanString(body.key, 40);
  if (!['platform', 'ai'].includes(key)) return fail('Unknown setting group.');
  let setting = state.settings.find((s) => s.key === key);
  if (!setting) {
    setting = { _id: `set-${key}`, key, value: {} };
    state.settings.push(setting);
  }
  setting.value = { ...setting.value, ...(body.value || {}) };
  await persist('settings', setting);
  await audit(state, user, 'settings.update', 'setting', key, JSON.stringify(setting.value).slice(0, 200));
  return json({ ok: true, setting, message: `${key === 'ai' ? 'AI settings' : 'System settings'} saved.` });
}
