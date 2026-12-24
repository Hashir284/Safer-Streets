'use client';

import { useEffect, useRef, useState } from 'react';
import { KARACHI_CENTER, categoryName } from '@/lib/constants';
import { Icon, StatusBadge, PriorityBadge, apiFetch, useToast, timeAgo } from './ui';

const PIN_COLORS = {
  Critical: '#DC2626', High: '#F59E0B', Medium: '#FF6B6B', Low: '#A1A1AA',
};

/**
 * Leaflet + OpenStreetMap safety map with clustering, filters handled by the
 * parent, hazard popups, optional click-to-pin and route polylines.
 */
export default function SafetyMap({
  reports = [], height = '560px', onPin = null, pin = null,
  routes = [], selectedRoute = 0, center = null, zoom = 12, interactive = true,
}) {
  const mapRef = useRef(null);
  const instanceRef = useRef(null);
  const layersRef = useRef([]);
  const [ready, setReady] = useState(false);
  const [selected, setSelected] = useState(null);
  const [legendOpen, setLegendOpen] = useState(false);
  const [locating, setLocating] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const L = (await import('leaflet')).default;
      await import('leaflet.markercluster');
      if (cancelled || !mapRef.current || instanceRef.current) return;
      const map = L.map(mapRef.current, { scrollWheelZoom: interactive }).setView(center || KARACHI_CENTER, zoom);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(map);
      if (onPin) {
        map.on('click', (e) => onPin({ lat: +e.latlng.lat.toFixed(6), lng: +e.latlng.lng.toFixed(6) }));
      }
      instanceRef.current = { L, map };
      setReady(true);
    })();
    return () => {
      cancelled = true;
      if (instanceRef.current) { instanceRef.current.map.remove(); instanceRef.current = null; }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!ready || !instanceRef.current) return;
    const { L, map } = instanceRef.current;
    layersRef.current.forEach((layer) => map.removeLayer(layer));
    layersRef.current = [];

    const cluster = L.markerClusterGroup({ showCoverageOnHover: false, maxClusterRadius: 55 });
    reports.forEach((r) => {
      const resolved = r.status === 'Resolved';
      const color = resolved ? '#FFFFFF' : PIN_COLORS[r.severity] || '#DC2626';
      const icon = L.divIcon({
        className: '',
        html: `<div class="srk-pin" style="background:${color}"><span style="color:${resolved ? '#111' : '#fff'}">${resolved ? '✓' : '!'}</span></div>`,
        iconSize: [30, 30], iconAnchor: [15, 28],
      });
      const marker = L.marker([r.lat, r.lng], { icon });
      const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
      marker.bindPopup(`
        <div style="min-width:210px">
          <p style="font-size:11px;font-weight:800;letter-spacing:.12em;color:#FF6B6B;margin:0">${esc(r.reportId)} · ${esc(r.status.toUpperCase())}</p>
          <p style="font-weight:700;font-size:15px;margin:6px 0 4px">${esc(r.title)}</p>
          <p style="color:#A1A1AA;font-size:12px;margin:0">${esc(categoryName(r.category))} · ${esc(r.area)}${r.street ? ` · ${esc(r.street)}` : ''}</p>
          <p style="color:#A1A1AA;font-size:12px;margin:6px 0 0">Severity: <b style="color:#fff">${esc(r.severity)}</b> · Priority: <b style="color:#fff">${esc(r.priority)}</b></p>
        </div>`);
      marker.on('click', () => setSelected(r));
      cluster.addLayer(marker);
    });
    map.addLayer(cluster);
    layersRef.current.push(cluster);

    // Risk heat circles from actual open reports (grouped by area).
    const byArea = {};
    reports.filter((r) => !['Resolved', 'Rejected', 'Duplicate'].includes(r.status)).forEach((r) => {
      byArea[r.area] = byArea[r.area] || { count: 0, lat: 0, lng: 0 };
      byArea[r.area].count += 1; byArea[r.area].lat += r.lat; byArea[r.area].lng += r.lng;
    });
    Object.entries(byArea).forEach(([area, v]) => {
      if (v.count < 2) return;
      const circle = L.circle([v.lat / v.count, v.lng / v.count], {
        radius: 500 + v.count * 220, color: '#DC2626', weight: 1,
        fillColor: '#DC2626', fillOpacity: Math.min(0.22, 0.06 + v.count * 0.03),
      }).bindTooltip(`${area}: ${v.count} open reported hazards`);
      circle.addTo(map);
      layersRef.current.push(circle);
    });

    routes.forEach((route, i) => {
      const line = L.polyline(route.geometry, {
        color: i === selectedRoute ? '#DC2626' : '#A1A1AA',
        weight: i === selectedRoute ? 6 : 4,
        opacity: i === selectedRoute ? 0.95 : 0.55,
        dashArray: i === selectedRoute ? null : '8 8',
      }).addTo(map);
      layersRef.current.push(line);
      if (i === selectedRoute && route.geometry.length) {
        map.fitBounds(line.getBounds(), { padding: [40, 40] });
      }
    });

    if (pin) {
      const pinMarker = L.marker([pin.lat, pin.lng], {
        icon: L.divIcon({
          className: '',
          html: '<div class="srk-pin" style="background:#DC2626"><span>●</span></div>',
          iconSize: [30, 30], iconAnchor: [15, 28],
        }),
      }).addTo(map).bindPopup('Selected hazard location').openPopup();
      layersRef.current.push(pinMarker);
    }
  }, [ready, reports, routes, selectedRoute, pin]);

  const locate = () => {
    if (!navigator.geolocation) { toast('Geolocation is not available in this browser.', 'error'); return; }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const { latitude, longitude } = pos.coords;
        instanceRef.current?.map.setView([latitude, longitude], 15);
        if (onPin) onPin({ lat: +latitude.toFixed(6), lng: +longitude.toFixed(6) });
        toast('Current location found and pinned.');
      },
      () => { setLocating(false); toast('Location permission was denied. Pin the location manually on the map.', 'error'); },
      { timeout: 8000 },
    );
  };

  return (
    <div className="relative overflow-hidden rounded-3xl border border-line bg-charcoal shadow-premium">
      <div ref={mapRef} style={{ height }} className="w-full" role="application" aria-label="Karachi safety map" />
      {!ready && (
        <div className="absolute inset-0 flex items-center justify-center bg-charcoal">
          <div className="text-center"><span className="mx-auto flex h-14 w-14 items-center justify-center rounded-3xl bg-crimson/12 text-xl text-bright"><Icon name="faMapLocationDot" /></span><p className="mt-4 flex items-center gap-3 text-sm text-muted"><span className="spinner" /> Loading Karachi safety map…</p></div>
        </div>
      )}
      {/* Live summary chip */}
      <div className="absolute left-4 top-4 z-[500] max-w-[calc(100%-7rem)] rounded-2xl border border-line bg-onyx/92 px-4 py-3 shadow-premium backdrop-blur">
        <p className="flex items-center gap-2 font-heading text-[10px] font-bold uppercase tracking-[0.18em] text-bright">
          <span className="h-2 w-2 rounded-full bg-crimson pulse-dot" aria-hidden="true" /> Karachi Safety Map
        </p>
        <p className="mt-1 text-xs text-muted">
          <b className="font-display text-base text-white">{reports.length}</b> shown
          {' · '}<b className="text-white">{reports.filter((r) => !['Resolved', 'Rejected', 'Duplicate'].includes(r.status)).length}</b> open
          {' · '}<b className="text-bright">{reports.filter((r) => r.severity === 'Critical' && r.status !== 'Resolved').length}</b> critical
        </p>
        {onPin && <p className="mt-1 text-[11px] font-semibold text-soft">Tap the map to pin the exact location.</p>}
      </div>
      <div className="absolute right-4 top-4 z-[500] flex flex-col items-end gap-2">
        <button type="button" onClick={locate} disabled={locating} aria-busy={locating}
          className="btn-primary !px-4 !py-2.5 !text-xs disabled:opacity-70">
          {locating ? <span className="spinner" /> : <Icon name="faLocationDot" />} My Location
        </button>
        <div className="flex gap-2">
          <button type="button" aria-label="Reset map view" title="Reset view"
            onClick={() => { instanceRef.current?.map.setView(center || KARACHI_CENTER, zoom); toast('Map view reset to Karachi overview.'); }}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-onyx/92 text-muted shadow-premium backdrop-blur transition hover:border-crimson hover:text-white">
            <Icon name="faCity" />
          </button>
          <button type="button" aria-expanded={legendOpen} aria-label="Toggle map legend"
            onClick={() => setLegendOpen((v) => !v)}
            className={`flex h-10 items-center gap-2 rounded-full border px-3.5 font-heading text-[11px] font-bold shadow-premium backdrop-blur transition ${legendOpen ? 'border-crimson bg-crimson text-white' : 'border-line bg-onyx/92 text-muted hover:border-crimson hover:text-white'}`}>
            <Icon name="faLayerGroup" /> Legend
          </button>
        </div>
        {legendOpen && (
          <div className="modal-in w-52 rounded-2xl border border-line bg-onyx/95 px-4 py-3.5 text-[11px] leading-relaxed text-muted shadow-premium backdrop-blur">
            <p className="mb-2 font-heading font-bold uppercase tracking-wider text-white">Hazard severity</p>
            <p className="flex items-center gap-2 py-0.5"><span className="h-2.5 w-2.5 rounded-full bg-crimson" />Critical severity</p>
            <p className="flex items-center gap-2 py-0.5"><span className="h-2.5 w-2.5 rounded-full bg-amberwarn" />High severity</p>
            <p className="flex items-center gap-2 py-0.5"><span className="h-2.5 w-2.5 rounded-full bg-bright" />Medium severity</p>
            <p className="flex items-center gap-2 py-0.5"><span className="h-2.5 w-2.5 rounded-full bg-muted" />Low severity</p>
            <p className="flex items-center gap-2 py-0.5"><span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-white text-[8px] font-bold text-onyx">✓</span>Verified resolved</p>
            <p className="mt-2 border-t border-line pt-2">Red zones summarise open reports by area — community data, not official closures.</p>
          </div>
        )}
      </div>
      {selected && (
        <article className="modal-in absolute bottom-4 left-4 z-[500] max-h-[72%] w-[min(92%,360px)] overflow-y-auto rounded-[24px] border border-line bg-onyx/96 p-5 shadow-premium backdrop-blur"
          aria-label={`Hazard ${selected.reportId} details`}>
          <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 rounded-t-[24px] bg-gradient-to-r from-crimson to-bright" />
          <div className="flex items-start justify-between gap-3">
            <p className="font-heading text-[11px] font-bold uppercase tracking-[0.18em] text-bright">
              {selected.reportId}{selected.createdAt ? ` · ${timeAgo(selected.createdAt)}` : ''}
            </p>
            <button type="button" aria-label="Close hazard details" onClick={() => setSelected(null)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line text-muted transition hover:border-crimson hover:text-white">
              <Icon name="faXmark" />
            </button>
          </div>
          <h4 className="mt-1.5 font-display text-lg font-bold leading-snug text-white">{selected.title}</h4>
          <p className="mt-1.5 flex items-start gap-2 text-xs leading-relaxed text-muted">
            <Icon name="faLocationDot" className="mt-0.5 shrink-0 text-bright" />
            {categoryName(selected.category)} · {selected.area}{selected.street ? ` · ${selected.street}` : ''}{selected.landmark ? ` · ${selected.landmark}` : ''}
          </p>
          {selected.description && <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-soft/90">{selected.description}</p>}
          <div className="mt-3.5 flex flex-wrap gap-2">
            <StatusBadge status={selected.status} />
            {selected.priority && <PriorityBadge value={selected.priority} />}
            <span className="rounded-full border border-line bg-deep px-2.5 py-1 font-heading text-[11px] font-bold text-muted">
              Severity: {selected.severity}
            </span>
          </div>
          {selected.evidence?.[0]?.url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={selected.evidence[0].url} alt={`Evidence for ${selected.title}`} className="mt-3.5 h-32 w-full rounded-2xl border border-line object-cover" loading="lazy" />
          )}
          <a className="btn-secondary mt-4 w-full !py-2.5 !text-xs" target="_blank" rel="noreferrer"
            href={`https://www.openstreetmap.org/directions?to=${selected.lat}%2C${selected.lng}`}>
            <Icon name="faRoute" className="text-bright" /> Navigate (OpenStreetMap)
          </a>
        </article>
      )}
    </div>
  );
}

export async function fetchReports(params = {}) {
  const qs = new URLSearchParams({ limit: '100', ...params }).toString();
  const data = await apiFetch(`/api/reports?${qs}`);
  return data.reports;
}
