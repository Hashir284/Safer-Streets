import { categoryName } from './constants.js';

function countBy(items, keyFn) {
  const map = new Map();
  for (const item of items) {
    const k = keyFn(item);
    map.set(k, (map.get(k) || 0) + 1);
  }
  return [...map.entries()].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
}

export function computeStats(state) {
  const reports = state.reports;
  const resolved = reports.filter((r) => r.status === 'Resolved');
  const open = reports.filter((r) => !['Resolved', 'Rejected', 'Duplicate'].includes(r.status));
  const critical = open.filter((r) => r.priority === 'Critical' || r.severity === 'Critical');
  const resolutionDays = resolved
    .filter((r) => r.resolvedAt && r.createdAt)
    .map((r) => (new Date(r.resolvedAt) - new Date(r.createdAt)) / 864e5);
  const avgResolutionDays = resolutionDays.length
    ? +(resolutionDays.reduce((a, b) => a + b, 0) / resolutionDays.length).toFixed(1) : null;
  return {
    totalReports: reports.length,
    openReports: open.length,
    resolvedReports: resolved.length,
    criticalOpen: critical.length,
    areasCovered: new Set(reports.map((r) => r.area)).size,
    citizens: state.users.filter((u) => u.role === 'citizen').length,
    fieldTeams: state.fieldTeams.length,
    avgResolutionDays,
    resolutionRate: reports.length ? Math.round((resolved.length / reports.length) * 100) : 0,
  };
}

export function computeAnalytics(state, from, to) {
  let reports = [...state.reports];
  if (from) reports = reports.filter((r) => new Date(r.createdAt) >= new Date(from));
  if (to) reports = reports.filter((r) => new Date(r.createdAt) <= new Date(to));
  const stats = computeStats({ ...state, reports });

  const byCategory = countBy(reports, (r) => categoryName(r.category));
  const byArea = countBy(reports, (r) => r.area);
  const byStatus = countBy(reports, (r) => r.status);
  const bySeverity = countBy(reports, (r) => r.severity || 'Medium');
  const byPriority = countBy(reports, (r) => r.priority || 'Medium');

  const months = new Map();
  for (const r of reports) {
    const d = new Date(r.createdAt);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    if (!months.has(key)) months.set(key, { month: key, submitted: 0, resolved: 0 });
    months.get(key).submitted += 1;
    if (r.status === 'Resolved') months.get(key).resolved += 1;
  }
  const monthly = [...months.values()].sort((a, b) => a.month.localeCompare(b.month));

  const teamWorkload = state.fieldTeams.map((t) => {
    const assigned = reports.filter((r) => r.assignedTeamId === t._id);
    return {
      name: t.name.replace(' Team', ''),
      active: assigned.filter((r) => !['Resolved', 'Rejected', 'Duplicate'].includes(r.status)).length,
      resolved: assigned.filter((r) => r.status === 'Resolved').length,
      total: assigned.length,
    };
  });

  const responseHours = state.history
    .filter((h) => h.from === 'Submitted')
    .map((h) => {
      const report = reports.find((r) => r._id === h.reportId);
      if (!report) return null;
      return (new Date(h.at) - new Date(report.createdAt)) / 36e5;
    })
    .filter((v) => v !== null && v >= 0);
  const avgResponseHours = responseHours.length
    ? +(responseHours.reduce((a, b) => a + b, 0) / responseHours.length).toFixed(1) : null;

  return {
    stats: { ...stats, avgResponseHours, reopened: reports.filter((r) => r.status === 'Reopened' || r.reopenedCount > 0).length, pending: reports.filter((r) => ['Submitted', 'Under Review'].includes(r.status)).length },
    byCategory, byArea, byStatus, bySeverity, byPriority, monthly, teamWorkload,
  };
}

export function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}
