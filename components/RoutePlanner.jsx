'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { AREAS } from '@/lib/constants';
import { Icon, StatusBadge, PriorityBadge, EmptyState, apiFetch, useToast } from './ui';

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
  const [swaps, setSwaps] = useState(0);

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

  const swap = () => { setStart(end); setEnd(start); setSwaps((n) => n + 1); toast('Start and destination swapped.'); };

  return (
    <div className="space-y-5">
      <div className="card relative overflow-hidden p-5 sm:p-6">
        <div className="crimson-glow pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="eyebrow"><Icon name="faRoute" /> Safe Route Assistance</p>
            <h3 className="mt-2 font-display text-xl font-bold text-white">Plan a route with fewer known hazards</h3>
          </div>
          <span className="rounded-full border border-line bg-onyx px-3.5 py-1.5 font-heading text-[11px] font-bold text-muted">
            {start.name} <span className="mx-1 text-bright">→</span> {end.name}
          </span>
        </div>
        <div className="relative flex flex-wrap items-end gap-3">
          <div className="min-w-[180px] flex-1">
            <label className="label" htmlFor="route-start"><span className="mr-2 inline-block h-2.5 w-2.5 rounded-full border-2 border-white bg-charcoal align-middle" />Start location</label>
            <select id="route-start" className="input" value={start.name}
              onChange={(e) => setStart(AREAS.find((a) => a.name === e.target.value))}>
              {AREAS.map((a) => <option key={a.name}>{a.name}</option>)}
            </select>
          </div>
          <button type="button" onClick={swap} aria-label="Swap start and destination"
            style={{ transform: `rotate(${swaps * 180}deg)` }}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-line bg-onyx text-bright shadow-premium transition-transform duration-500 hover:border-crimson focus-visible:outline focus-visible:outline-2 focus-visible:outline-crimson">
            <Icon name="faArrowsSplitUpAndLeft" />
          </button>
          <div className="min-w-[180px] flex-1">
            <label className="label" htmlFor="route-end"><span className="mr-2 inline-block h-2.5 w-2.5 rounded-full bg-crimson align-middle" />Destination</label>
            <select id="route-end" className="input" value={end.name}
              onChange={(e) => setEnd(AREAS.find((a) => a.name === e.target.value))}>
              {AREAS.map((a) => <option key={a.name}>{a.name}</option>)}
            </select>
          </div>
          <button type="button" onClick={find} disabled={busy} aria-busy={busy} className="btn-primary !py-3.5 disabled:opacity-70">
            {busy ? <><span className="spinner" /> Finding routes…</> : <><Icon name="faRoute" /> Find Safer Route</>}
          </button>
        </div>
        <p className="relative mt-3 text-xs leading-relaxed text-muted">
          Routing by OSRM on OpenStreetMap data. Known hazards are SafeRoute community reports near the path —
          not live traffic, closures or official advisories.
        </p>
        {unavailable && (
          <p className="relative mt-4 rounded-2xl border border-amberwarn/50 bg-amberwarn/10 px-4 py-3 text-sm text-soft" role="alert">
            <Icon name="faTriangleExclamation" className="mr-2 text-amberwarn" />{unavailable}
          </p>
        )}
      </div>

      <SafetyMap reports={reports} routes={routes} selectedRoute={selected} height="520px" />

      {busy && (
        <div className="grid gap-4 md:grid-cols-3" role="status" aria-label="Finding routes">
          {[0, 1, 2].map((i) => <div key={i} className="skeleton h-36 rounded-3xl" aria-hidden="true" />)}
          <span className="sr-only">Finding safer routes…</span>
        </div>
      )}
      {!busy && routes.length === 0 && !unavailable && (
        <EmptyState icon="faRoute" title="No route calculated yet"
          body="Choose a start and destination above, then Find Safer Route. Options are ranked by known reported hazards near the path — never a guarantee of safety." />
      )}

      {routes.length > 0 && (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            {routes.map((route, i) => (
              <button key={route.id} type="button" onClick={() => { setSelected(i); toast(`Route ${i + 1} selected on the map.`); }}
                className={`card relative overflow-hidden p-5 text-left transition hover:-translate-y-1 ${i === selected ? '!border-crimson shadow-crimson' : 'hover:border-crimson/50'}`}
                aria-pressed={i === selected}>
                {i === selected && <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-crimson to-bright" />}
                <p className="flex items-center justify-between gap-2 font-heading text-[11px] font-bold uppercase tracking-[0.18em] text-bright">
                  <span>Route {i + 1}{i === 0 ? ' · Fewest known hazards' : ''}</span>
                  {i === selected && <span className="flex h-6 w-6 items-center justify-center rounded-full bg-crimson text-[10px] text-white"><Icon name="faCheck" /></span>}
                </p>
                <p className="mt-2 font-display text-2xl font-bold text-white">
                  {route.distanceKm} km <span className="text-sm font-semibold text-muted">· ~{route.durationMin} min</span>
                </p>
                <p className="mt-2 text-sm text-muted">
                  <b className={route.hazardCount ? 'text-amberwarn' : 'text-white'}>{route.hazardCount}</b> known hazard{route.hazardCount === 1 ? '' : 's'} within 600 m
                  {route.criticalCount > 0 && <> · <b className="text-bright">{route.criticalCount} critical</b></>}
                </p>
                <span className="mt-3 block h-1.5 overflow-hidden rounded-full bg-onyx" aria-hidden="true">
                  <span className={`block h-full rounded-full transition-all duration-700 ${route.criticalCount > 0 ? 'bg-crimson' : route.hazardCount > 0 ? 'bg-amberwarn' : 'bg-white'}`}
                    style={{ width: `${Math.min(100, route.hazardCount * 18 + (route.hazardCount ? 12 : 4))}%` }} />
                </span>
                <span className="mt-2 block text-[11px] font-semibold text-muted">
                  {route.hazardCount === 0 ? 'No open reports near this path right now' : 'Tap to inspect hazards along this route'}
                </span>
              </button>
            ))}
          </div>

          <section className="card p-5 sm:p-6" aria-label="Hazards along selected route">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-display text-lg font-bold text-white">
                Known hazards along Route {selected + 1}
              </h3>
              <span className="rounded-full border border-line bg-onyx px-3 py-1 font-heading text-[11px] font-bold text-muted">
                {routes[selected].hazards.length} within 600 m
              </span>
            </div>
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
                    <span className="flex shrink-0 flex-wrap gap-2">
                      <StatusBadge status={h.status} />
                      {h.priority && <PriorityBadge value={h.priority} />}
                    </span>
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
