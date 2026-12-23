import { json, fail, rateLimit } from '@/lib/api';
import { ensureStore } from '@/lib/store';
import { haversineKm } from '@/lib/analytics';
import { categoryName } from '@/lib/constants';

/**
 * Safe-route assistance via the OSRM public router.
 * Returns route alternatives (when OSRM provides them) plus known SafeRoute
 * hazards near each route. It NEVER guarantees a route is safe.
 */
function distanceToRouteKm(lat, lng, coords) {
  let min = Infinity;
  for (const [clng, clat] of coords) {
    const d = haversineKm(lat, lng, clat, clng);
    if (d < min) min = d;
  }
  return min;
}

export async function POST(req) {
  if (!rateLimit(req, 'route', 30)) return fail('Too many route requests. Please wait a minute.', 429);
  const body = await req.json().catch(() => ({}));
  const start = body.start; const end = body.end;
  const valid = (p) => p && Number.isFinite(Number(p.lat)) && Number.isFinite(Number(p.lng));
  if (!valid(start) || !valid(end)) return fail('Choose a start and destination first.');
  const base = process.env.OSRM_BASE_URL || 'https://router.project-osrm.org';
  const url = `${base}/route/v1/driving/${Number(start.lng)},${Number(start.lat)};${Number(end.lng)},${Number(end.lat)}?overview=full&geometries=geojson&alternatives=true&steps=false`;
  let data;
  try {
    const res = await fetch(url, { headers: { 'User-Agent': 'SafeRouteKarachi/1.0' } });
    if (!res.ok) throw new Error(`OSRM responded ${res.status}`);
    data = await res.json();
  } catch (err) {
    return json({
      ok: false, unavailable: true,
      error: `Routing service is currently unavailable (${err.message}). Please try again shortly — no route has been invented.`,
    }, 502);
  }
  if (!data.routes?.length) return fail('No drivable route was found between these points.', 404);

  const state = await ensureStore();
  const openHazards = state.reports.filter((r) => !['Resolved', 'Rejected', 'Duplicate'].includes(r.status));
  const routes = data.routes.map((route, i) => {
    const coords = route.geometry.coordinates;
    const hazards = openHazards
      .map((r) => ({ report: r, distanceKm: +distanceToRouteKm(r.lat, r.lng, coords).toFixed(2) }))
      .filter((h) => h.distanceKm <= 0.6)
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, 12)
      .map((h) => ({
        reportId: h.report.reportId, title: h.report.title, category: categoryName(h.report.category),
        area: h.report.area, status: h.report.status, severity: h.report.severity,
        distanceKm: h.distanceKm, lat: h.report.lat, lng: h.report.lng,
      }));
    return {
      id: i + 1,
      distanceKm: +(route.distance / 1000).toFixed(1),
      durationMin: Math.round(route.duration / 60),
      geometry: coords.map(([lng, lat]) => [lat, lng]),
      hazards,
      hazardCount: hazards.length,
      criticalCount: hazards.filter((h) => h.severity === 'Critical').length,
    };
  }).sort((a, b) => a.hazardCount - b.hazardCount || a.durationMin - b.durationMin);

  return json({
    ok: true, routes,
    warning: 'Routes show known reported hazards near the path. No route can be guaranteed completely safe — always drive carefully and follow official road signs.',
    provider: 'OSRM (OpenStreetMap data)',
  });
}
