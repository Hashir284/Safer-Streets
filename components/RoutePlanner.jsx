'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { AREAS } from '@/lib/constants';
import { Icon, StatusBadge, apiFetch, useToast } from './ui';

const SafetyMap = dynamic(() => import('./SafetyMap'), { ssr: false });

export default function RoutePlanner({ reports = [] }) {
  const { toast } = useToast();
  const [start, setStart] = useState(AREAS[0]);
  const [end, setEnd] = useState(AREAS[3]);
  const [routes, setRoutes] = useState([]);
  const [selected, setSelected] = useState(0);
  const [warning, setWarning] = useState('');
  const [busy, setBusy] = useState(false);
  const [unavailable, setUnavailable] = useState('');

  const find = async () => {
    if (start.name === end.name) { toast('Choose two different areas for start and destination.', 'error'); return; }
    setBusy(true); setUnavailable('');
    try {
      const data = await apiFetch('/api/route', {
        method: 'POST',
        body: JSON.stringify({ start: { lat: start.lat, lng: start.lng }, end: { lat: end.lat, lng: end.lng } }),
      });
      setRoutes(data.routes);
      setSelected(0);
      setWarning(data.warning);
      toast(`Found ${data.routes.length} route option${data.routes.length > 1 ? 's' : ''} via OSRM. Fewest known hazards shown first.`);
    } catch (err) {
      setRoutes([]);
      setUnavailable(err.message);
      toast(err.message, 'error');
    } finally { setBusy(false); }
  };

  const swap = () => { setStart(end); setEnd(start); toast('Start and destination swapped.'); };

  return (
    <div className="space-y-5">
      <div className="card p-5 sm:p-6">
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-[180px] flex-1">
            <label className="label" htmlFor="route-start">Start location</label>
            <select id="route-start" className="input" value={start.name}
              onChange={(e) => setStart(AREAS.find((a) => a.name === e.target.value))}>
              {AREAS.map((a) => <option key={a.name}>{a.name}</option>)}
            </select>
          </div>
          <button type="button" onClick={swap} aria-label="Swap start and destination"
            className="flex h-12 w-12 items-center justify-center rounded-full border border-line bg-onyx text-bright transition hover:border-crimson hover:rotate-180 duration-500">
            <Icon name="faArrowsSplitUpAndLeft" />
          </button>
          <div className="min-w-[180px] flex-1">
            <label className="label" htmlFor="route-end">Destination</label>
            <select id="route-end" className="input" value={end.name}
              onChange={(e) => setEnd(AREAS.find((a) => a.name === e.target.value))}>
              {AREAS.map((a) => <option key={a.name}>{a.name}</option>)}
            </select>
          </div>
          <button type="button" onClick={find} disabled={busy} className="btn-primary !py-3.5">
            {busy ? <><span className="spinner" /> Finding routes…</> : <><Icon name="faRoute" /> Find Safer Route</>}
          </button>
        </div>
        <p className="mt-3 text-xs text-muted">
          Routing by OSRM on OpenStreetMap data. Known hazards are SafeRoute community reports near the path —
          not live traffic, closures or official advisories.
        </p>
        {unavailable && (
          <p className="mt-4 rounded-2xl border border-amberwarn/50 bg-amberwarn/10 px-4 py-3 text-sm text-soft" role="alert">
            <Icon name="faTriangleExclamation" className="mr-2 text-amberwarn" />{unavailable}
          </p>
        )}
      </div>

      <SafetyMap reports={reports} routes={routes} selectedRoute={selected} height="520px" />

      {routes.length > 0 && (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            {routes.map((route, i) => (
              <button key={route.id} type="button" onClick={() => { setSelected(i); toast(`Route ${i + 1} selected on the map.`); }}
                className={`card p-5 text-left transition hover:-translate-y-1 ${i === selected ? '!border-crimson shadow-crimson' : ''}`}
                aria-pressed={i === selected}>
                <p className="font-heading text-[11px] font-bold uppercase tracking-[0.18em] text-bright">
                  Route {i + 1}{i === 0 ? ' · Fewest known hazards' : ''}
                </p>
                <p className="mt-2 font-display text-2xl font-bold text-white">
                  {route.distanceKm} km <span className="text-sm font-semibold text-muted">· ~{route.durationMin} min</span>
                </p>
                <p className="mt-2 text-sm text-muted">
                  <b className={route.hazardCount ? 'text-amberwarn' : 'text-white'}>{route.hazardCount}</b> known hazard{route.hazardCount === 1 ? '' : 's'} within 600 m
                  {route.criticalCount > 0 && <> · <b className="text-bright">{route.criticalCount} critical</b></>}
                </p>
              </button>
            ))}
          </div>

          <section className="card p-5 sm:p-6" aria-label="Hazards along selected route">
            <h3 className="font-display text-lg font-bold text-white">
              Known hazards along Route {selected + 1}
            </h3>
            {routes[selected].hazards.length === 0 ? (
              <p className="mt-3 text-sm leading-relaxed text-muted">
                No open SafeRoute reports within 600 m of this route right now. That does not guarantee the
                road is hazard-free — unreported dangers may exist.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-line">
                {routes[selected].hazards.map((h) => (
                  <li key={h.reportId} className="flex flex-wrap items-center gap-3 py-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-crimson/12 text-bright">
                      <Icon name="faTriangleExclamation" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-white">{h.title}</span>
                      <span className="text-xs text-muted">{h.reportId} · {h.category} · {h.area} · {Math.round(h.distanceKm * 1000)} m from route</span>
                    </span>
                    <StatusBadge status={h.status} />
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-4 rounded-2xl border border-amberwarn/40 bg-amberwarn/10 px-4 py-3 text-sm text-soft">
              <Icon name="faTriangleExclamation" className="mr-2 text-amberwarn" />{warning}
            </p>
          </section>
        </>
      )}
    </div>
  );
}
