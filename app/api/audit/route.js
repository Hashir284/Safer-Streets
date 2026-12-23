import { json, requireRole, paginate } from '@/lib/api';

export async function GET(req) {
  const { state, error } = await requireRole(req, ['admin', 'authority']);
  if (error) return error;
  const logs = [...state.auditLogs].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const { items, pagination } = paginate(logs, req);
  const history = [...state.history].sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 50)
    .map((h) => ({ ...h, reportCode: state.reports.find((r) => r._id === h.reportId)?.reportId || h.reportId }));
  return json({ ok: true, logs: items, history, pagination });
}
