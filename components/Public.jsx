'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { CATEGORIES, AREAS, IMAGES, categoryName } from '@/lib/constants';
import {
  Icon, Reveal, CountUp, StatusBadge, PriorityBadge, EmptyState, apiFetch, useToast, timeAgo,
} from './ui';
import { ReportsTable } from './Reports';
import RoutePlanner from './RoutePlanner';
import { ChartCard, CategoryBar, MonthlyArea, StatusDonut } from './Charts';

const SafetyMap = dynamic(() => import('./SafetyMap'), { ssr: false });

export function useStats() {
  const [data, setData] = useState(null);
  useEffect(() => {
    apiFetch('/api/stats').then(setData).catch(() => setData(null));
  }, []);
  return data;
}
export function useReports(limit = 100) {
  const [reports, setReports] = useState([]);
  useEffect(() => {
    apiFetch(`/api/reports?limit=${limit}`).then((d) => setReports(d.reports)).catch(() => setReports([]));
  }, [limit]);
  return reports;
}

export function PageHero({ eyebrow, title, accent, body, image = IMAGES.cityNight }) {
  return (
    <section className="relative overflow-hidden pt-[76px]">
      <div className="absolute inset-0">
        <Image src={image} alt="" fill priority className="object-cover" sizes="100vw" />
        <div className="hero-vignette absolute inset-0" />
      </div>
      <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
        <Reveal>
          <p className="eyebrow"><Icon name="faShieldHalved" /> {eyebrow}</p>
          <h1 className="mt-5 max-w-3xl font-display text-4xl font-bold leading-[1.05] text-white sm:text-5xl lg:text-6xl">
            {title} {accent && <span className="text-bright">{accent}</span>}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-soft/85 sm:text-lg">{body}</p>
        </Reveal>
      </div>
    </section>
  );
}

export function StatsBand({ stats }) {
  const items = stats ? [
    ['faClipboardList', stats.totalReports, 'Hazard reports recorded'],
    ['faTriangleExclamation', stats.openReports, 'Open hazards being tracked'],
    ['faCircleCheck', stats.resolvedReports, 'Verified resolutions'],
    ['faCity', stats.areasCovered, 'Karachi areas covered'],
    ['faFlag', stats.criticalOpen, 'Critical hazards open'],
    ['faGaugeHigh', stats.avgResolutionDays === null ? '—' : stats.avgResolutionDays, 'Avg days to resolution'],
  ] : [];
  return (
    <section className="border-y border-line bg-charcoal" aria-label="Platform statistics">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-px px-4 py-10 sm:px-6 lg:grid-cols-3 lg:px-8 xl:grid-cols-6">
        {items.map(([icon, value, label]) => (
          <Reveal key={label} className="px-3 py-3 text-center">
            <Icon name={icon} className="text-bright" />
            <p className="mt-2 font-display text-3xl font-bold text-white">
              {typeof value === 'number' ? <CountUp value={value} /> : value}
            </p>
            <p className="mt-1 font-heading text-[11px] font-bold uppercase tracking-wider text-muted">{label}</p>
          </Reveal>
        ))}
        {!stats && <p className="col-span-full text-center text-sm text-muted">Loading live platform statistics…</p>}
      </div>
      <p className="pb-6 text-center text-xs text-muted">Computed live from SafeRoute platform records — never invented city-wide claims.</p>
    </section>
  );
}

const WORKFLOW = [
  ['faCamera', 'Citizen Reports', 'Pin the hazard, add photo evidence and describe the danger in under two minutes.'],
  ['faEye', 'Authority Reviews', 'Municipal officers inspect evidence, verify the report and set priority.'],
  ['faScrewdriverWrench', 'Team Assigned', 'The right field team gets the task with a target completion date.'],
  ['faListCheck', 'Work + Proof', 'The team documents before/after evidence and submits completion proof.'],
  ['faShieldHalved', 'Verified Resolved', 'Only after authority verification is the hazard marked resolved for citizens.'],
];

export function Workflow({ dark = false }) {
  return (
    <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-5">
      {WORKFLOW.map(([icon, title, body], i) => (
        <Reveal key={title} delay={i * 0.08}>
          <article className={`group relative h-full rounded-3xl border p-6 transition hover:-translate-y-1.5 ${
            dark ? 'border-line bg-onyx hover:border-crimson/60' : 'border-line bg-charcoal hover:border-crimson/60'}`}>
            <span className="absolute right-5 top-4 font-display text-4xl font-bold text-white/8">{String(i + 1).padStart(2, '0')}</span>
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-crimson text-white shadow-crimson transition group-hover:-rotate-6">
              <Icon name={icon} />
            </span>
            <h3 className="mt-4 font-display font-bold text-white">{title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">{body}</p>
          </article>
        </Reveal>
      ))}
    </div>
  );
}

export function CategoryGrid({ limit = 14 }) {
  const stats = useStats();
  const counts = Object.fromEntries((stats?.byCategory || []).map((c) => [c.name, c.value]));
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {CATEGORIES.slice(0, limit).map((c, i) => (
        <Reveal key={c.slug} delay={(i % 4) * 0.06}>
          <Link href={`/safety-reports?category=${c.slug}`}
            className="group block h-full rounded-3xl border border-line bg-charcoal p-6 transition hover:-translate-y-1.5 hover:border-crimson/60">
            <div className="flex items-start justify-between">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-crimson/12 text-lg text-bright transition group-hover:bg-crimson group-hover:text-white">
                <Icon name={c.icon} />
              </span>
              <span className="rounded-full border border-line bg-deep px-2.5 py-1 text-[11px] font-bold text-muted">
                {counts[c.name] || 0} reports
              </span>
            </div>
            <h3 className="mt-4 font-display font-bold text-white">{c.name}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">{c.description}</p>
            <p className="mt-4 inline-flex items-center gap-2 font-heading text-xs font-bold text-bright">
              View reports <Icon name="faArrowRight" className="text-[10px] transition-transform group-hover:translate-x-1" />
            </p>
          </Link>
        </Reveal>
      ))}
    </div>
  );
}

export function FaqList({ items }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="divide-y divide-line rounded-3xl border border-line bg-charcoal px-6">
      {items.map(([q, a], i) => (
        <div key={q}>
          <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}
            className="flex w-full items-center justify-between gap-4 py-5 text-left font-display font-bold text-white">
            {q}
            <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition ${open === i ? 'border-crimson bg-crimson text-white' : 'border-line text-bright'}`}>
              <Icon name="faChevronDown" className={`text-xs transition-transform duration-300 ${open === i ? 'rotate-180' : ''}`} />
            </span>
          </button>
          {open === i && <p className="pb-5 pr-10 text-sm leading-relaxed text-muted">{a}</p>}
        </div>
      ))}
    </div>
  );
}

export const FAQS = [
  ['What is SafeRoute Karachi?', 'A citizen-powered road and street safety platform. Citizens report hazards with photo evidence and a map pin; municipal authorities verify and assign field teams; completion is only marked resolved after evidence verification.'],
  ['Who can report a hazard?', 'Any registered citizen. Public registration always creates a Citizen account. Authority and Field Team accounts are provisioned by administrators to protect the workflow.'],
  ['What hazards can I report?', 'Potholes, damaged roads, broken streetlights and signals, missing signs, unsafe intersections and crossings, damaged or blocked footpaths, exposed utilities, construction dangers, fallen trees, road flooding and more.'],
  ['How is a resolution verified?', 'The field team uploads before/after evidence and submits completion proof. The authority inspects it and either approves Verified Resolution or reopens the report with a reason. Work is never auto-closed.'],
  ['Does the safety map show live traffic or closures?', 'No. The map shows SafeRoute community reports and verified resolutions only. We never fabricate live traffic, incidents, sensors or official road closures.'],
  ['Can AI decide my report?', 'No. AI (OpenRouter, when configured) only suggests category and severity. Humans verify, assign and approve. Without an API key, a clearly-labelled basic keyword suggestion is shown instead of fake AI.'],
  ['Is a suggested route guaranteed safe?', 'Never. Route assistance lists known reported hazards near OSRM routes so you can compare options. Unreported dangers may exist — always follow official signs.'],
  ['Is my personal information public?', 'No. Public views never expose citizen email or phone. Only authorised authorities and the assigned field team see operational details.'],
];

export function FinalCta() {
  return (
    <section className="relative overflow-hidden">
      <Image src={IMAGES.traffic} alt="Karachi city traffic at dusk" fill className="object-cover" sizes="100vw" />
      <div className="hero-vignette absolute inset-0" />
      <div className="relative mx-auto max-w-7xl px-4 py-24 text-center sm:px-6 lg:px-8">
        <Reveal>
          <p className="eyebrow"><Icon name="faShieldHalved" /> Report · Respond · Protect</p>
          <h2 className="mx-auto mt-5 max-w-3xl font-display text-4xl font-bold leading-tight text-white sm:text-5xl">
            See a hazard? <span className="text-bright">Report it before someone gets hurt.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-soft/85">
            Two minutes, one photo, one pin — and Karachi&apos;s response teams can verify, assign and fix it
            through a workflow you can track to verified resolution.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3.5">
            <Link href="/register" className="btn-primary !px-8 !py-4 !text-base"><Icon name="faTriangleExclamation" /> Report a Hazard</Link>
            <Link href="/safety-map" className="btn-secondary !px-8 !py-4 !text-base"><Icon name="faMapLocationDot" className="text-bright" /> Explore Safety Map</Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function SafetyMapPage() {
  const reports = useReports();
  const [tab, setTab] = useState('map');
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('all');
  const [severity, setSeverity] = useState('all');
  const [area, setArea] = useState('all');
  const [from, setFrom] = useState('');
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('area')) setArea(params.get('area'));
  }, []);
  const filtered = reports.filter((r) =>
    (category === 'all' || r.category === category)
    && (status === 'all' || r.status === status)
    && (severity === 'all' || r.severity === severity)
    && (area === 'all' || r.area === area)
    && (!from || new Date(r.createdAt) >= new Date(from)));
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Safety map views">
        {[['map', 'Hazard Map', 'faMapLocationDot'], ['route', 'Safe Route Assistance', 'faRoute']].map(([id, label, icon]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
            className={tab === id ? 'btn-primary !py-3' : 'btn-secondary !py-3'}>
            <Icon name={icon} /> {label}
          </button>
        ))}
        <Link href="/register" className="btn-secondary !py-3 ml-auto"><Icon name="faTriangleExclamation" className="text-bright" /> Report on Map</Link>
      </div>
      {tab === 'map' ? (
        <>
          <div className="card flex flex-wrap gap-3 p-4">
            <select aria-label="Filter by category" className="input min-w-[170px] flex-1 !w-auto" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="all">All categories</option>
              {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
            <select aria-label="Filter by status" className="input min-w-[160px] flex-1 !w-auto" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="all">All statuses</option>
              {['Submitted', 'Under Review', 'Verified', 'Assigned', 'In Progress', 'Awaiting Verification', 'Resolved', 'Reopened', 'On Hold'].map((s) => <option key={s}>{s}</option>)}
            </select>
            <select aria-label="Filter by severity" className="input min-w-[140px] flex-1 !w-auto" value={severity} onChange={(e) => setSeverity(e.target.value)}>
              <option value="all">All severities</option>
              {['Critical', 'High', 'Medium', 'Low'].map((s) => <option key={s}>{s}</option>)}
            </select>
            <select aria-label="Filter by area" className="input min-w-[160px] flex-1 !w-auto" value={area} onChange={(e) => setArea(e.target.value)}>
              <option value="all">All areas</option>
              {AREAS.map((a) => <option key={a.name}>{a.name}</option>)}
            </select>
            <input aria-label="Reports from date" type="date" className="input min-w-[160px] flex-1 !w-auto" value={from} onChange={(e) => setFrom(e.target.value)} />
          </div>
          <p className="text-sm text-muted">
            Showing <b className="text-white">{filtered.length}</b> community-reported hazards.
            White pins are verified resolved; red zones summarise open reports. Unverified reports are labelled by status.
          </p>
          <SafetyMap reports={filtered} height="620px" />
        </>
      ) : (
        <RoutePlanner reports={reports} />
      )}
    </div>
  );
}

export function SafetyReportsPage() {
  const reports = useReports();
  const stats = useStats();
  const [user, setUser] = useState(null);
  const [initialQ, setInitialQ] = useState('');
  useEffect(() => {
    apiFetch('/api/auth/me').then((d) => setUser(d.user)).catch(() => {});
    const params = new URLSearchParams(window.location.search);
    if (params.get('q')) setInitialQ(params.get('q'));
  }, []);
  const visible = initialQ ? reports.filter((r) => r.reportId === initialQ) : reports;
  return (
    <div className="space-y-6">
      {stats && (
        <div className="grid gap-5 xl:grid-cols-2">
          <ChartCard title="Reports by Category" subtitle="Live platform records"><CategoryBar data={stats.byCategory} /></ChartCard>
          <ChartCard title="Reports by Status" subtitle="From submission to verified resolution"><StatusDonut data={stats.byStatus} /></ChartCard>
        </div>
      )}
      <ReportsTable reports={visible.length ? visible : reports} user={user} showReporter={false} />
      <p className="text-xs leading-relaxed text-muted">
        Public report views protect citizen privacy: reporter contact details and internal authority notes are never shown.
        Open any report to see evidence and full status history.
      </p>
    </div>
  );
}

export function ContactForm() {
  const { toast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const data = await apiFetch('/api/contact', { method: 'POST', body: JSON.stringify(form) });
      toast(data.message);
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) { toast(err.message, 'error'); } finally { setBusy(false); }
  };
  return (
    <form onSubmit={submit} className="card p-6 sm:p-8">
      <h2 className="font-display text-2xl font-bold text-white">Send a Message</h2>
      <p className="mt-1.5 text-sm text-muted">Partnerships, authority onboarding, press or platform feedback.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="contact-name">Your name *</label>
          <input id="contact-name" className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
        <div><label className="label" htmlFor="contact-email">Email *</label>
          <input id="contact-email" type="email" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="contact-subject">Subject</label>
          <input id="contact-subject" className="input" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="e.g. Municipal authority onboarding" /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="contact-message">Message *</label>
          <textarea id="contact-message" className="input min-h-[140px]" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required /></div>
      </div>
      <button type="submit" disabled={busy} className="btn-primary mt-6 !px-8">
        {busy ? <><span className="spinner" /> Sending…</> : <><Icon name="faEnvelope" /> Send Message</>}
      </button>
    </form>
  );
}

export function RecentReports({ limit = 6 }) {
  const reports = useReports(limit);
  if (!reports.length) return <EmptyState icon="faClipboardList" title="No reports yet" body="Citizen hazard reports will appear here as they are submitted." />;
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {reports.slice(0, limit).map((r, i) => (
        <Reveal key={r._id} delay={(i % 3) * 0.07}>
          <article className="group h-full overflow-hidden rounded-3xl border border-line bg-charcoal transition hover:-translate-y-1.5 hover:border-crimson/60">
            <div className="relative h-40 overflow-hidden">
              {r.evidence?.[0]?.url
                // eslint-disable-next-line @next/next/no-img-element
                ? <img src={r.evidence[0].url} alt={`Evidence: ${r.title}`} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" loading="lazy" />
                : <div className="flex h-full items-center justify-center bg-deep text-3xl text-bright"><Icon name="faTriangleExclamation" /></div>}
              <span className="absolute left-4 top-4 rounded-full bg-black/70 px-3 py-1 font-heading text-[11px] font-bold text-white backdrop-blur">{r.reportId}</span>
            </div>
            <div className="p-5">
              <h3 className="font-display font-bold leading-snug text-white">{r.title}</h3>
              <p className="mt-1.5 text-xs text-muted">{categoryName(r.category)} · {r.area} · {timeAgo(r.createdAt)}</p>
              <div className="mt-3.5 flex flex-wrap gap-2"><StatusBadge status={r.status} /><PriorityBadge value={r.priority} /></div>
            </div>
          </article>
        </Reveal>
      ))}
    </div>
  );
}
