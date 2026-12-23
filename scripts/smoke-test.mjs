/**
 * SafeRoute Karachi end-to-end API smoke test.
 * Usage: start the app (npm run build && npm start, or npm run dev), then
 *   BASE_URL=http://localhost:3000 npm run test:smoke
 */
const BASE = process.env.BASE_URL || 'http://localhost:3000';
let passed = 0; let failed = 0;
const results = [];

function check(name, ok, detail = '') {
  if (ok) passed += 1; else failed += 1;
  results.push(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
}

async function call(path, { method = 'GET', body, cookie } = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  const setCookie = res.headers.get('set-cookie');
  return { status: res.status, data, cookie: setCookie ? setCookie.split(';')[0] : cookie };
}

async function login(email, password) {
  return call('/api/auth/login', { method: 'POST', body: { email, password } });
}

const health = await call('/api/health');
check('Health endpoint', health.data.ok === true, `dataMode=${health.data.dataMode}`);

const stats = await call('/api/stats');
check('Public stats from records', stats.data.ok && stats.data.stats.totalReports > 0, `total=${stats.data.stats?.totalReports}`);

const mapData = await call('/api/reports?limit=100');
check('Map data endpoint', mapData.data.ok && mapData.data.reports.length > 0, `${mapData.data.reports?.length} reports with coordinates`);
check('Reports have coordinates', mapData.data.reports.every((r) => Number.isFinite(r.lat) && Number.isFinite(r.lng)));

const stamp = Date.now();
const reg = await call('/api/auth/register', {
  method: 'POST',
  body: {
    name: 'Smoke Test Citizen', email: `smoke-${stamp}@example.com`, phone: '+92 300 1234567',
    area: 'Clifton', password: process.env.SMOKE_TEST_PASSWORD || 'SmokeTest@123', confirmPassword: process.env.SMOKE_TEST_PASSWORD || 'SmokeTest@123', terms: true,
  },
});
check('Register citizen', reg.status === 201 && reg.data.user?.role === 'citizen', reg.data.message || reg.data.error);
const citizenCookie = reg.cookie;

const badLogin = await login('citizen@saferoute.pk', 'wrong-password');
check('Wrong password rejected', badLogin.status === 401);

const roles = [
  ['citizen@saferoute.pk', process.env.SEED_CITIZEN_PASSWORD, 'citizen'],
  ['authority@saferoute.pk', process.env.SEED_AUTHORITY_PASSWORD, 'authority'],
  ['fieldteam@saferoute.pk', process.env.SEED_FIELD_TEAM_PASSWORD, 'field-team'],
  ['admin@saferoute.pk', process.env.SEED_ADMIN_PASSWORD, 'admin'],
];
const cookies = {};
for (const [email, password, role] of roles) {
  const res = await login(email, password);
  check(`Login ${role}`, res.data.ok && res.data.user?.role === role, res.data.redirect || res.data.error);
  cookies[role] = res.cookie;
}

const unauth = await call('/api/analytics');
check('Analytics blocked unauthenticated', unauth.status === 401);
const citizenAnalytics = await call('/api/analytics', { cookie: cookies.citizen });
check('Analytics blocked for citizen (RBAC)', citizenAnalytics.status === 403);
const analytics = await call('/api/analytics', { cookie: cookies.authority });
check('Analytics for authority', analytics.data.ok && analytics.data.byCategory?.length > 0);

const dup = await call('/api/reports', {
  method: 'POST', cookie: cookies.citizen,
  body: { checkDuplicate: true, category: 'potholes', lat: 24.8138, lng: 67.03 },
});
check('Duplicate warning check', dup.data.ok && Array.isArray(dup.data.duplicates), `${dup.data.duplicates?.length} nearby`);

const created = await call('/api/reports', {
  method: 'POST', cookie: citizenCookie,
  body: {
    title: `Smoke test pothole ${stamp}`, category: 'potholes',
    description: 'Automated smoke-test hazard: deep pothole reported to verify the full reporting-to-resolution workflow.',
    area: 'Clifton', street: 'Boat Basin Road', landmark: 'Smoke test',
    lat: 24.815, lng: 67.032, severity: 'High',
    evidence: [{ kind: 'photo', url: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?q=80&w=800', name: 'smoke.jpg' }],
  },
});
check('Citizen submits report', created.status === 201 && /^SRK-/.test(created.data.report?.reportId || ''), created.data.report?.reportId);
const reportId = created.data.report?._id;

const citizenVerify = await call(`/api/reports/${reportId}/action`, {
  method: 'POST', cookie: citizenCookie, body: { action: 'verify' },
});
check('Citizen cannot verify own report (RBAC)', citizenVerify.status === 403);

const verify = await call(`/api/reports/${reportId}/action`, {
  method: 'POST', cookie: cookies.authority, body: { action: 'verify', note: 'Smoke: evidence inspected.' },
});
check('Authority verifies', verify.data.ok && verify.data.report.status === 'Verified');

const teams = await call('/api/teams', { cookie: cookies.authority });
const central = teams.data.teams.find((t) => t.name.includes('Central')) || teams.data.teams[0];
const assign = await call(`/api/reports/${reportId}/action`, {
  method: 'POST', cookie: cookies.authority,
  body: { action: 'assign', teamId: central._id, priority: 'High', targetDate: new Date(Date.now() + 3 * 864e5).toISOString() },
});
check('Authority assigns field team', assign.data.ok && assign.data.report.status === 'Assigned', central.name);

// Field lead of the assigned team (Central lead is fieldteam@saferoute.pk).
const fieldCookie = central.leadName?.includes('Bilal') ? cookies['field-team'] : cookies['field-team'];
const accept = await call(`/api/reports/${reportId}/action`, {
  method: 'POST', cookie: fieldCookie, body: { action: 'accept', note: 'Smoke: accepted.' },
});
check('Field team accepts', accept.data.ok, accept.data.error || accept.data.report?.status);

const start = await call(`/api/reports/${reportId}/action`, {
  method: 'POST', cookie: fieldCookie, body: { action: 'start', note: 'Smoke: on site.' },
});
check('Field team starts work', start.data.ok && start.data.report.status === 'In Progress', start.data.error);

const earlyApprove = await call(`/api/reports/${reportId}/action`, {
  method: 'POST', cookie: cookies.authority, body: { action: 'approve-resolution' },
});
check('Cannot approve before completion proof', earlyApprove.status === 400);

const complete = await call(`/api/reports/${reportId}/action`, {
  method: 'POST', cookie: fieldCookie,
  body: {
    action: 'complete', note: 'Smoke: repair finished.',
    completionEvidence: [{ kind: 'after-photo', url: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?q=80&w=800', name: 'after.jpg' }],
  },
});
check('Field team submits completion', complete.data.ok && complete.data.report.status === 'Awaiting Verification', complete.data.error);

const approve = await call(`/api/reports/${reportId}/action`, {
  method: 'POST', cookie: cookies.authority, body: { action: 'approve-resolution', note: 'Smoke: proof verified.' },
});
check('Authority approves verified resolution', approve.data.ok && approve.data.report.status === 'Resolved');

const detail = await call(`/api/reports/${reportId}`, { cookie: citizenCookie });
check('Status history recorded', detail.data.ok && detail.data.history.length >= 6, `${detail.data.history?.length} transitions`);

const notif = await call('/api/notifications', { cookie: citizenCookie });
check('Citizen notifications created', notif.data.ok && notif.data.notifications.length > 0, `${notif.data.unread} unread`);

const ai = await call('/api/ai/analyze', {
  method: 'POST', cookie: cookies.citizen,
  body: { title: 'Deep pothole', description: 'A deep pothole near the crossing is dangerous for motorbike riders at night.' },
});
check('AI endpoint honest mode', ai.data.ok && Boolean(ai.data.analysis?.label), ai.data.analysis?.label);

const route = await call('/api/route', {
  method: 'POST',
  body: { start: { lat: 24.8138, lng: 67.03 }, end: { lat: 24.92, lng: 67.09 } },
});
check('OSRM route assistance', route.data.ok === true || route.data.unavailable === true,
  route.data.ok ? `${route.data.routes.length} route(s), hazards=${route.data.routes[0].hazardCount}` : 'unavailable state shown honestly');

const usersBlocked = await call('/api/users', { cookie: cookies.citizen });
check('User management blocked for citizen', usersBlocked.status === 403);
const users = await call('/api/users', { cookie: cookies.admin });
check('Admin lists users', users.data.ok && users.data.users.length >= 10);

console.log(results.join('\n'));
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
