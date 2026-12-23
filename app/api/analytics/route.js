import { json, requireRole } from '@/lib/api';
import { computeAnalytics } from '@/lib/analytics';

export async function GET(req) {
  const { state, error } = await requireRole(req, ['authority', 'admin', 'field-team']);
  if (error) return error;
  const url = new URL(req.url);
  const data = computeAnalytics(state, url.searchParams.get('from'), url.searchParams.get('to'));
  if (url.searchParams.get('format') === 'csv') {
    const rows = [['Report ID', 'Title', 'Category', 'Area', 'Status', 'Priority', 'Severity', 'Created', 'Resolved']];
    for (const r of state.reports) rows.push([r.reportId, `"${String(r.title).replace(/"/g, '""')}"`, r.category, r.area, r.status, r.priority, r.severity, r.createdAt, r.resolvedAt || '']);
    return new Response(rows.map((r) => r.join(',')).join('\n'), {
      headers: { 'Content-Type': 'text/csv', 'Content-Disposition': 'attachment; filename="saferoute-analytics.csv"' },
    });
  }
  return json({ ok: true, ...data });
}
