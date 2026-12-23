import { json, fail, rateLimit, cleanString, currentUser, audit, notifyRole, paginate } from '@/lib/api';
import { ensureStore, persist, uid, publicReport } from '@/lib/store';
import { CATEGORIES, SEVERITIES } from '@/lib/constants';
import { haversineKm } from '@/lib/analytics';

function filterReports(reports, url) {
  let out = [...reports];
  const q = (url.searchParams.get('q') || '').toLowerCase();
  const category = url.searchParams.get('category');
  const status = url.searchParams.get('status');
  const severity = url.searchParams.get('severity');
  const area = url.searchParams.get('area');
  const from = url.searchParams.get('from');
  const to = url.searchParams.get('to');
  if (q) out = out.filter((r) => [r.title, r.reportId, r.area, r.street, r.landmark].join(' ').toLowerCase().includes(q));
  if (category && category !== 'all') out = out.filter((r) => r.category === category);
  if (status && status !== 'all') out = out.filter((r) => r.status === status);
  if (severity && severity !== 'all') out = out.filter((r) => r.severity === severity);
  if (area && area !== 'all') out = out.filter((r) => r.area === area);
  if (from) out = out.filter((r) => new Date(r.createdAt) >= new Date(from));
  if (to) out = out.filter((r) => new Date(r.createdAt) <= new Date(`${to}T23:59:59`));
  return out.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export async function GET(req) {
  const { state, user } = await currentUser(req);
  const url = new URL(req.url);
  let reports = state.reports;
  const scope = url.searchParams.get('scope');
  if (scope === 'mine') {
    if (!user) return fail('Please sign in.', 401);
    reports = reports.filter((r) => r.reporterId === user._id);
  } else if (scope === 'assigned') {
    if (!user) return fail('Please sign in.', 401);
    if (user.role === 'field-team') reports = reports.filter((r) => r.assignedTeamId === user.teamId);
  } else if (!user || user.role === 'citizen') {
    // Public/citizen view: hide rejected & duplicate internals' notes via publicReport.
    reports = reports.filter((r) => r.status !== 'Rejected');
  }
  const filtered = filterReports(reports, url);
  const { items, pagination } = paginate(filtered, req);
  const enriched = items.map((r) => ({
    ...publicReport(r, user),
    reporterName: state.users.find((u) => u._id === r.reporterId)?.name || 'Citizen',
    teamName: state.fieldTeams.find((t) => t._id === r.assignedTeamId)?.name || null,
  }));
  return json({ ok: true, reports: enriched, pagination });
}

export async function POST(req) {
  if (!rateLimit(req, 'report-create', 20)) return fail('Too many submissions. Please wait a minute.', 429);
  const { state, user } = await currentUser(req);
  if (!user) return fail('Please sign in as a citizen to report a hazard.', 401);
  if (!['citizen', 'admin'].includes(user.role)) return fail('Only citizen accounts can submit hazard reports.', 403);
  const body = await req.json().catch(() => ({}));

  // Duplicate check mode (used by the form before final submission).
  if (body.checkDuplicate) {
    const lat = Number(body.lat); const lng = Number(body.lng);
    const nearby = state.reports.filter((r) =>
      r.category === body.category && !['Resolved', 'Rejected', 'Duplicate'].includes(r.status) &&
      Number.isFinite(lat) && haversineKm(lat, lng, r.lat, r.lng) <= 0.35);
    return json({ ok: true, duplicates: nearby.map((r) => publicReport(r, user)) });
  }

  const title = cleanString(body.title, 140);
  const category = cleanString(body.category, 60);
  const description = cleanString(body.description, 2000);
  const area = cleanString(body.area, 60);
  const street = cleanString(body.street, 140);
  const landmark = cleanString(body.landmark, 140);
  const lat = Number(body.lat); const lng = Number(body.lng);
  const severity = SEVERITIES.includes(body.severity) ? body.severity : 'Medium';
  if (title.length < 6) return fail('Please give the hazard a clear title (at least 6 characters).');
  if (!CATEGORIES.some((c) => c.slug === category) && !state.categories.some((c) => c.slug === category)) return fail('Please choose a valid hazard category.');
  if (description.length < 20) return fail('Please describe the hazard in at least 20 characters so teams can act on it.');
  if (!area) return fail('Please select the area.');
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < 24.5 || lat > 25.4 || lng < 66.5 || lng > 67.6) {
    return fail('Please pin the hazard location on the Karachi map (or use GPS).');
  }
  const evidence = Array.isArray(body.evidence) ? body.evidence.slice(0, 6).map((e) => ({
    kind: cleanString(e.kind, 30) || 'photo',
    url: typeof e.url === 'string' && (e.url.startsWith('https://') || e.url.startsWith('data:image/')) ? e.url.slice(0, 1500000) : '',
    name: cleanString(e.name, 120) || 'Evidence',
  })).filter((e) => e.url) : [];

  const year = new Date().getFullYear();
  const seq = 1001 + state.reports.length;
  const report = {
    _id: uid('r'), reportId: `SRK-${year}-${seq}`,
    title, category, description, area, street, landmark, lat, lng,
    status: 'Submitted', priority: severity === 'Critical' ? 'Critical' : 'Medium', severity,
    reporterId: user._id, assignedTeamId: null, targetDate: null,
    observedAt: body.observedAt ? new Date(body.observedAt).toISOString() : new Date().toISOString(),
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    resolvedAt: null, reopenedCount: 0, progress: 0, duplicateOf: null, rejectionReason: null,
    internalNotes: [], evidence, completionEvidence: [],
    videoUrl: typeof body.videoUrl === 'string' && body.videoUrl.startsWith('https://') ? body.videoUrl.slice(0, 500) : null,
  };
  state.reports.unshift(report);
  const history = { _id: uid('h'), reportId: report._id, from: null, to: 'Submitted', byUserId: user._id, byName: user.name, note: 'Report submitted with evidence.', at: report.createdAt };
  state.history.unshift(history);
  for (const e of evidence) {
    const ev = { _id: uid('ev'), reportId: report._id, ...e, uploadedBy: user._id, createdAt: report.createdAt };
    state.evidence.unshift(ev);
    await persist('evidence', ev);
  }
  await persist('reports', report);
  await persist('history', history);
  await audit(state, user, 'report.create', 'report', report.reportId, title);
  await notifyRole(state, 'authority', 'New hazard report', `${report.reportId} — ${title} (${area}) needs review.`, 'report', report._id);
  return json({ ok: true, report: publicReport(report, user), message: `Report ${report.reportId} submitted successfully. Authorities have been notified.` }, 201);
}
