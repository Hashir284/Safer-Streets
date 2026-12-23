import { json } from '@/lib/api';
import { ensureStore, dataMode } from '@/lib/store';
import { computeStats, computeAnalytics } from '@/lib/analytics';

export async function GET() {
  const state = await ensureStore();
  const analytics = computeAnalytics(state);
  return json({
    ok: true,
    stats: computeStats(state),
    byCategory: analytics.byCategory,
    byArea: analytics.byArea,
    byStatus: analytics.byStatus,
    monthly: analytics.monthly,
    dataMode: dataMode(),
    note: 'Statistics are computed from SafeRoute platform records only.',
  });
}
