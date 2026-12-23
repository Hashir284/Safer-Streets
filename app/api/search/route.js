import { json } from '@/lib/api';
import { ensureStore, publicReport } from '@/lib/store';
import { categoryName } from '@/lib/constants';

export async function GET(req) {
  const state = await ensureStore();
  const q = (new URL(req.url).searchParams.get('q') || '').toLowerCase().trim();
  if (q.length < 2) return json({ ok: true, reports: [], areas: [], categories: [] });
  const reports = state.reports
    .filter((r) => [r.title, r.reportId, r.area, r.street, categoryName(r.category)].join(' ').toLowerCase().includes(q))
    .slice(0, 8)
    .map((r) => publicReport(r, null));
  const areas = state.areas.filter((a) => a.name.toLowerCase().includes(q)).slice(0, 5);
  const categories = state.categories.filter((c) => c.name.toLowerCase().includes(q)).slice(0, 5);
  return json({ ok: true, reports, areas, categories });
}
