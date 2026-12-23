'use client';

import { useEffect, useRef, useState } from 'react';
import { KARACHI_CENTER, categoryName } from '@/lib/constants';
import { Icon, StatusBadge, apiFetch, useToast } from './ui';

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
      marker.bindPopup(`
        <div style="min-width:210px">
          <p style="font-size:11px;font-weight:800;letter-spacing:.12em;color:#FF6B6B;margin:0">${r.reportId} · ${r.status.toUpperCase()}</p>
          <p style="font-weight:700;font-size:15px;margin:6px 0 4px">${r.title}</p>
          <p style="color:#A1A1AA;font-size:12px;margin:0">${categoryName(r.category)} · ${r.area}${r.street ? ` · ${r.street}` : ''}</p>
          <p style="color:#A1A1AA;font-size:12px;margin:6px 0 0">Severity: <b style="color:#fff">${r.severity}</b> · Priority: <b style="color:#fff">${r.priority}</b></p>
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
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        instanceRef.current?.map.setView([latitude, longitude], 15);
        if (onPin) onPin({ lat: +latitude.toFixed(6), lng: +longitude.toFixed(6) });
        toast('Current location found and pinned.');
      },
      () => toast('Location permission was denied. Pin the location manually on the map.', 'error'),
      { timeout: 8000 },
    );
  };

  return (
    <div className="relative overflow-hidden rounded-3xl border border-line bg-charcoal shadow-premium">
      <div ref={mapRef} style={{ height }} className="w-full" role="application" aria-label="Karachi safety map" />
      {!ready && (
        <div className="absolute inset-0 flex items-center justify-center bg-charcoal">
          <p className="flex items-center gap-3 text-sm text-muted"><span className="spinner" /> Loading Karachi safety map…</p>
        </div>
      )}
      <div className="absolute right-4 top-4 z-[500] flex flex-col gap-2">
        <button type="button" onClick={locate} className="btn-primary !px-4 !py-2.5 !text-xs">
          <Icon name="faLocationDot" /> My Location
        </button>
        <div className="rounded-2xl border border-line bg-onyx/92 px-3.5 py-3 text-[11px] leading-relaxed text-muted backdrop-blur">
          <p className="mb-1.5 font-heading font-bold uppercase tracking-wider text-white">Legend</p>
          <p><span className="mr-2 inline-block h-2.5 w-2.5 rounded-full bg-crimson" />Critical severity</p>
          <p><span className="mr-2 inline-block h-2.5 w-2.5 rounded-full bg-amberwarn" />High severity</p>
          <p><span className="mr-2 inline-block h-2.5 w-2.5 rounded-full bg-bright" />Medium severity</p>
          <p><span className="mr-2 inline-block h-2.5 w-2.5 rounded-full bg-white" />Verified resolved</p>
        </div>
      </div>
      {selected && (
        <div className="absolute bottom-4 left-4 z-[500] w-[min(92%,340px)] rounded-3xl border border-line bg-onyx/95 p-5 shadow-premium backdrop-blur">
          <div className="flex items-start justify-between gap-3">
            <p className="font-heading text-[11px] font-bold uppercase tracking-[0.18em] text-bright">{selected.reportId}</p>
            <button type="button" aria-label="Close hazard details" onClick={() => setSelected(null)} className="text-muted hover:text-white">
              <Icon name="faXmark" />
            </button>
          </div>
          <h4 className="mt-1.5 font-display text-base font-bold leading-snug text-white">{selected.title}</h4>
          <p className="mt-1.5 text-xs leading-relaxed text-muted">
            {categoryName(selected.category)} · {selected.area}{selected.street ? ` · ${selected.street}` : ''}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <StatusBadge status={selected.status} />
            <span className="rounded-full border border-line bg-deep px-2.5 py-1 font-heading text-[11px] font-bold text-muted">
              Severity: {selected.severity}
            </span>
          </div>
          {selected.evidence?.[0]?.url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={selected.evidence[0].url} alt={`Evidence for ${selected.title}`} className="mt-3 h-28 w-full rounded-2xl object-cover" />
          )}
        </div>
      )}
    </div>
  );
}

export async function fetchReports(params = {}) {
  const qs = new URLSearchParams({ limit: '100', ...params }).toString();
  const data = await apiFetch(`/api/reports?${qs}`);
  return data.reports;
}
