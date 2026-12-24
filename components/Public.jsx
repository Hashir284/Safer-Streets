'use client';

import { useEffect, useRef, useState } from 'react';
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

/* ---------------- cinematic inner-page hero ---------------- */
export function PageHero({ eyebrow, title, accent, body, image = IMAGES.cityNight }) {
  const ref = useRef(null);
  useEffect(() => {
    let ctx;
    let cancelled = false;
    (async () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const gsap = (await import('gsap')).default;
      const { ScrollTrigger } = await import('gsap/ScrollTrigger');
      if (cancelled || !ref.current) return;
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        gsap.fromTo('.page-hero-bg', { scale: 1.12 }, { scale: 1, duration: 2, ease: 'power2.out' });
        gsap.fromTo('.page-hero-in > *',
          { opacity: 0, y: 34 },
          { opacity: 1, y: 0, duration: 0.9, stagger: 0.12, ease: 'power3.out', delay: 0.2 });
        gsap.to('.page-hero-bg', {
          yPercent: 12, ease: 'none',
          scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: true },
        });
      }, ref);
    })();
    return () => { cancelled = true; ctx?.revert(); };
  }, []);

  return (
    <section ref={ref} className="noise relative overflow-hidden pt-[76px]">
      <div className="absolute inset-0" aria-hidden="true">
        <div className="page-hero-bg absolute -inset-y-20 inset-x-0">
          <Image src={image} alt="" fill priority className="object-cover" sizes="100vw" />
        </div>
        <div className="hero-vignette absolute inset-0" />
        <div className="crimson-glow absolute inset-0" />
        <div className="grid-pattern absolute inset-0 opacity-40" />
      </div>
      <div className="relative mx-auto max-w-shell px-4 py-20 sm:px-6 sm:py-24 lg:px-10 lg:py-28">
        <div className="page-hero-in">
          <p className="eyebrow"><Icon name="faShieldHalved" /> {eyebrow}</p>
          <h1 className="display-title mt-6 max-w-4xl">
            {title} {accent && <span className="text-bright">{accent}</span>}
          </h1>
          <div aria-hidden="true" className="mt-7 h-[3px] w-24 rounded-full bg-gradient-to-r from-crimson to-bright" />
          <p className="lead mt-6 max-w-2xl !text-soft/85">{body}</p>
        </div>
      </div>
    </section>
  );
}

/* ---------------- live stats band (real API values, count-up) ---------------- */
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
    <section className="relative overflow-hidden border-y border-line bg-charcoal" aria-label="Platform statistics">
      <div aria-hidden="true" className="grid-pattern-fine pointer-events-none absolute inset-0 opacity-70" />
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-crimson to-transparent" />
      <div className="relative mx-auto grid max-w-shell grid-cols-2 px-4 py-12 sm:px-6 lg:grid-cols-3 lg:px-10 xl:grid-cols-6">
        {items.map(([icon, value, label], i) => (
          <Reveal key={label} delay={i * 0.06}
            className={`group px-3 py-4 text-center ${i > 0 ? 'border-l border-line/60' : ''} ${i % 2 === 0 ? 'max-lg:border-l-0' : ''} ${i % 3 === 0 ? 'lg:max-xl:border-l-0' : ''}`}>
            <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-crimson/40 bg-crimson/10 text-sm text-bright transition duration-500 group-hover:bg-crimson group-hover:text-white">
              <Icon name={icon} />
            </span>
            <p className="mt-3 font-display text-4xl font-bold tracking-tight text-white">
              {typeof value === 'number' ? <CountUp value={value} /> : value}
            </p>
            <p className="mt-1.5 font-heading text-[11px] font-bold uppercase tracking-wider text-muted">{label}</p>
          </Reveal>
        ))}
        {!stats && (
          <div className="col-span-full grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6" aria-label="Loading live platform statistics">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="px-3 py-4">
                <div className="skeleton mx-auto h-10 w-10 !rounded-full" />
                <div className="skeleton mx-auto mt-3 h-9 w-20" />
                <div className="skeleton mx-auto mt-2 h-3 w-28" />
              </div>
            ))}
          </div>
        )}
      </div>
      <p className="relative flex items-center justify-center gap-2 px-4 pb-7 text-center text-xs text-muted">
        <span aria-hidden="true" className="pulse-dot h-1.5 w-1.5 rounded-full bg-bright" />
        Computed live from SafeRoute platform records — never invented city-wide claims.
      </p>
    </section>
  );
}

/* ---------------- five-step workflow (connected timeline) ---------------- */
const WORKFLOW = [
  ['faCamera', 'Citizen Reports', 'Pin the hazard, add photo evidence and describe the danger in under two minutes.'],
  ['faEye', 'Authority Reviews', 'Municipal officers inspect evidence, verify the report and set priority.'],
  ['faScrewdriverWrench', 'Team Assigned', 'The right field team gets the task with a target completion date.'],
  ['faListCheck', 'Work + Proof', 'The team documents before/after evidence and submits completion proof.'],
  ['faShieldHalved', 'Verified Resolved', 'Only after authority verification is the hazard marked resolved for citizens.'],
];

export function Workflow({ dark = false }) {
  const ref = useRef(null);
  useEffect(() => {
    let ctx;
    let cancelled = false;
    (async () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const gsap = (await import('gsap')).default;
      const { ScrollTrigger } = await import('gsap/ScrollTrigger');
      if (cancelled || !ref.current) return;
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        gsap.fromTo('.workflow-line', { scaleX: 0 }, {
          scaleX: 1, duration: 1.6, ease: 'power3.inOut',
          scrollTrigger: { trigger: ref.current, start: 'top 78%', once: true },
        });
        gsap.fromTo('.workflow-node', { scale: 0 }, {
          scale: 1, duration: 0.55, stagger: 0.22, ease: 'back.out(2.2)',
          scrollTrigger: { trigger: ref.current, start: 'top 78%', once: true },
        });
      }, ref);
    })();
    return () => { cancelled = true; ctx?.revert(); };
  }, []);

  return (
    <div ref={ref} className="relative">
      {/* connecting rail (desktop) */}
      <div aria-hidden="true" className="absolute left-[10%] right-[10%] top-7 hidden h-px bg-line xl:block">
        <div className="workflow-line h-full origin-left bg-gradient-to-r from-crimson via-bright to-crimson" />
      </div>
      <ol className="relative grid gap-4 md:grid-cols-3 xl:grid-cols-5">
        {WORKFLOW.map(([icon, title, body], i) => (
          <Reveal key={title} delay={i * 0.08} as="li">
            <article className={`group relative h-full overflow-hidden rounded-3xl border p-6 pt-16 transition-all duration-500 ease-cinematic hover:-translate-y-1.5 hover:border-crimson/60 ${
              dark ? 'border-line bg-onyx' : 'border-line bg-charcoal'}`}>
              <span aria-hidden="true" className="index-num absolute -right-1 top-3 text-6xl">{String(i + 1).padStart(2, '0')}</span>
              <span className="workflow-node absolute left-6 top-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-crimson text-white shadow-crimson">
                <Icon name={icon} />
              </span>
              <h3 className="relative mt-2 font-display font-bold text-white">{title}</h3>
              <p className="relative mt-1.5 text-sm leading-relaxed text-muted">{body}</p>
              <span aria-hidden="true" className="mt-5 block h-[3px] w-8 rounded-full bg-crimson transition-all duration-500 group-hover:w-full" />
            </article>
          </Reveal>
        ))}
      </ol>
    </div>
  );
}

/* ---------------- hazard category index (editorial rows) ---------------- */
export function CategoryGrid({ limit = 14 }) {
  const stats = useStats();
  const counts = Object.fromEntries((stats?.byCategory || []).map((c) => [c.name, c.value]));
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {CATEGORIES.slice(0, limit).map((c, i) => (
        <Reveal key={c.slug} delay={(i % 4) * 0.06}>
          <Link href={`/safety-reports?category=${c.slug}`}
            className="group relative block h-full overflow-hidden rounded-3xl border border-line bg-charcoal p-6 transition-all duration-500 ease-cinematic hover:-translate-y-1.5 hover:border-crimson/60">
            <span aria-hidden="true" className="index-num absolute -right-1 -top-2 text-6xl opacity-70">
              {String(i + 1).padStart(2, '0')}
            </span>
            <div className="relative flex items-start justify-between gap-3">
              <span className="icon-tile"><Icon name={c.icon} /></span>
              <span className="badge">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-bright" />
                {counts[c.name] || 0} reports
              </span>
            </div>
            <h3 className="relative mt-4 font-display font-bold text-white">{c.name}</h3>
            <p className="relative mt-1.5 text-sm leading-relaxed text-muted">{c.description}</p>
            <p className="relative mt-4 inline-flex items-center gap-2 font-heading text-xs font-bold text-bright">
              View reports <Icon name="faArrowRight" className="text-[10px] transition-transform duration-300 group-hover:translate-x-1.5" />
            </p>
            <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-crimson to-bright transition-transform duration-500 ease-cinematic group-hover:scale-x-100" />
          </Link>
        </Reveal>
      ))}
    </div>
  );
}

/* ---------------- FAQ accordion (smooth height) ---------------- */
export function FaqList({ items }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="overflow-hidden rounded-[28px] border border-line bg-charcoal shadow-premium">
      {items.map(([q, a], i) => {
        const isOpen = open === i;
        return (
          <div key={q} className={`${i > 0 ? 'border-t border-line' : ''} transition-colors duration-300 ${isOpen ? 'bg-deep/50' : ''}`}>
            <h3>
              <button type="button" aria-expanded={isOpen} aria-controls={`faq-panel-${i}`} id={`faq-button-${i}`}
                onClick={() => setOpen(isOpen ? -1 : i)}
                className="flex w-full items-center gap-4 px-6 py-5 text-left font-display font-bold text-white sm:px-7">
                <span aria-hidden="true" className={`hidden font-display text-sm font-bold sm:block ${isOpen ? 'text-bright' : 'text-muted'}`}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="flex-1">{q}</span>
                <span aria-hidden="true" className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${isOpen ? 'rotate-180 border-crimson bg-crimson text-white' : 'border-line text-bright'}`}>
                  <Icon name="faChevronDown" className="text-xs" />
                </span>
              </button>
            </h3>
            <div id={`faq-panel-${i}`} role="region" aria-labelledby={`faq-button-${i}`}
              className="grid transition-all duration-500 ease-cinematic"
              style={{ gridTemplateRows: isOpen ? '1fr' : '0fr', opacity: isOpen ? 1 : 0 }}>
              <div className="overflow-hidden">
                <p className="px-6 pb-6 text-sm leading-relaxed text-muted sm:px-7 sm:pl-[4.25rem]">{a}</p>
              </div>
            </div>
          </div>
        );
      })}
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

/* ---------------- closing cinematic CTA ---------------- */
export function FinalCta() {
  const ref = useRef(null);
  useEffect(() => {
    let ctx;
    let cancelled = false;
    (async () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const gsap = (await import('gsap')).default;
      const { ScrollTrigger } = await import('gsap/ScrollTrigger');
      if (cancelled || !ref.current) return;
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        gsap.fromTo('.final-cta-bg', { yPercent: -10 }, {
          yPercent: 10, ease: 'none',
          scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: true },
        });
      }, ref);
    })();
    return () => { cancelled = true; ctx?.revert(); };
  }, []);

  return (
    <section ref={ref} className="noise relative overflow-hidden">
      <div className="final-cta-bg absolute -inset-y-24 inset-x-0" aria-hidden="true">
        <Image src={IMAGES.traffic} alt="" fill className="object-cover" sizes="100vw" />
      </div>
      <div className="hero-vignette absolute inset-0" aria-hidden="true" />
      <div className="crimson-glow absolute inset-0" aria-hidden="true" />
      <div className="relative mx-auto max-w-shell px-4 py-24 text-center sm:px-6 lg:px-10 lg:py-32">
        <Reveal>
          <p className="eyebrow"><Icon name="faShieldHalved" /> Report · Respond · Protect</p>
          <h2 className="display-title mx-auto mt-6 max-w-4xl">
            See a hazard? <span className="text-bright">Report it before someone gets hurt.</span>
          </h2>
          <p className="lead mx-auto mt-5 max-w-2xl !text-soft/85">
            Two minutes, one photo, one pin — and Karachi&apos;s response teams can verify, assign and fix it
            through a workflow you can track to verified resolution.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3.5">
            <Link href="/register" className="btn-primary btn-lg"><Icon name="faTriangleExclamation" /> Report a Hazard</Link>
            <Link href="/safety-map" className="btn-outline btn-lg"><Icon name="faMapLocationDot" className="text-bright" /> Explore Safety Map</Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------- safety map page body ---------------- */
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
  const hasFilters = category !== 'all' || status !== 'all' || severity !== 'all' || area !== 'all' || from !== '';
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Safety map views">
        {[['map', 'Hazard Map', 'faMapLocationDot'], ['route', 'Safe Route Assistance', 'faRoute']].map(([id, label, icon]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
            className={tab === id ? 'btn-primary !py-3' : 'btn-secondary !py-3'}>
            <Icon name={icon} /> {label}
          </button>
        ))}
        <Link href="/register" className="btn-secondary ml-auto !py-3"><Icon name="faTriangleExclamation" className="text-bright" /> Report on Map</Link>
      </div>
      {tab === 'map' ? (
        <>
          <div className="card flex flex-wrap items-end gap-3 p-4">
            <div className="min-w-[170px] flex-1">
              <label className="label" htmlFor="map-filter-category">Category</label>
              <select id="map-filter-category" className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="all">All categories</option>
                {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
              </select>
            </div>
            <div className="min-w-[160px] flex-1">
              <label className="label" htmlFor="map-filter-status">Status</label>
              <select id="map-filter-status" className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="all">All statuses</option>
                {['Submitted', 'Under Review', 'Verified', 'Assigned', 'In Progress', 'Awaiting Verification', 'Resolved', 'Reopened', 'On Hold'].map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="min-w-[140px] flex-1">
              <label className="label" htmlFor="map-filter-severity">Severity</label>
              <select id="map-filter-severity" className="input" value={severity} onChange={(e) => setSeverity(e.target.value)}>
                <option value="all">All severities</option>
                {['Critical', 'High', 'Medium', 'Low'].map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="min-w-[160px] flex-1">
              <label className="label" htmlFor="map-filter-area">Area</label>
              <select id="map-filter-area" className="input" value={area} onChange={(e) => setArea(e.target.value)}>
                <option value="all">All areas</option>
                {AREAS.map((a) => <option key={a.name}>{a.name}</option>)}
              </select>
            </div>
            <div className="min-w-[160px] flex-1">
              <label className="label" htmlFor="map-filter-from">From date</label>
              <input id="map-filter-from" type="date" className="input" value={from} onChange={(e) => setFrom(e.target.value)} />
            </div>
            {hasFilters && (
              <button type="button" className="btn-destructive !py-3"
                onClick={() => { setCategory('all'); setStatus('all'); setSeverity('all'); setArea('all'); setFrom(''); }}>
                <Icon name="faXmark" /> Clear
              </button>
            )}
          </div>
          <p className="flex flex-wrap items-center gap-2 text-sm text-muted" role="status">
            <span aria-hidden="true" className="pulse-dot h-2 w-2 rounded-full bg-bright" />
            Showing <b className="text-white">{filtered.length}</b> community-reported hazards.
            White pins are verified resolved; red zones summarise open reports. Unverified reports are labelled by status.
          </p>
          <div className="overflow-hidden rounded-[28px] border border-line shadow-lift">
            <SafetyMap reports={filtered} height="620px" />
          </div>
        </>
      ) : (
        <RoutePlanner reports={reports} />
      )}
    </div>
  );
}

/* ---------------- safety reports page body ---------------- */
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
      <p className="flex items-start gap-2.5 text-xs leading-relaxed text-muted">
        <Icon name="faLock" className="mt-0.5 shrink-0 text-bright" />
        Public report views protect citizen privacy: reporter contact details and internal authority notes are never shown.
        Open any report to see evidence and full status history.
      </p>
    </div>
  );
}

/* ---------------- contact form (posts to /api/contact) ---------------- */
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
    <form onSubmit={submit} className="card relative overflow-hidden p-6 sm:p-8" aria-label="Contact SafeRoute Karachi">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-crimson via-bright to-transparent" />
      <p className="eyebrow-plain">Message the platform team</p>
      <h2 className="mt-3 font-display text-2xl font-bold text-white">Send a Message</h2>
      <p className="mt-1.5 text-sm text-muted">Partnerships, authority onboarding, press or platform feedback. Messages are saved and reviewed by administrators.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="contact-name">Your name *</label>
          <input id="contact-name" className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required autoComplete="name" placeholder="Your full name" /></div>
        <div><label className="label" htmlFor="contact-email">Email *</label>
          <input id="contact-email" type="email" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required autoComplete="email" placeholder="you@example.com" /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="contact-subject">Subject</label>
          <input id="contact-subject" className="input" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="e.g. Municipal authority onboarding" /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="contact-message">Message *</label>
          <textarea id="contact-message" className="input min-h-[150px]" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required placeholder="How can the SafeRoute Karachi team help?" /></div>
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button type="submit" disabled={busy} className="btn-primary !px-8" aria-live="polite">
          {busy ? <><span className="spinner" /> Sending…</> : <><Icon name="faEnvelope" /> Send Message</>}
        </button>
        <p className="flex items-center gap-2 text-xs text-muted">
          <Icon name="faLock" className="text-bright" /> Your details are never shown publicly.
        </p>
      </div>
    </form>
  );
}

/* ---------------- latest community reports ---------------- */
export function RecentReports({ limit = 6 }) {
  const reports = useReports(limit);
  if (!reports.length) return <EmptyState icon="faClipboardList" title="No reports yet" body="Citizen hazard reports will appear here as they are submitted." />;
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {reports.slice(0, limit).map((r, i) => (
        <Reveal key={r._id} delay={(i % 3) * 0.07}>
          <article className="group h-full overflow-hidden rounded-3xl border border-line bg-charcoal transition-all duration-500 ease-cinematic hover:-translate-y-1.5 hover:border-crimson/60 hover:shadow-lift">
            <div className="relative h-44 overflow-hidden">
              {r.evidence?.[0]?.url
                // eslint-disable-next-line @next/next/no-img-element
                ? <img src={r.evidence[0].url} alt={`Evidence: ${r.title}`} className="h-full w-full object-cover transition duration-700 ease-cinematic group-hover:scale-105" loading="lazy" />
                : (
                  <div className="grid-pattern flex h-full items-center justify-center bg-deep text-3xl text-bright">
                    <Icon name="faTriangleExclamation" />
                  </div>
                )}
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
              <span className="absolute left-4 top-4 rounded-full border border-white/20 bg-black/70 px-3 py-1 font-heading text-[11px] font-bold tracking-wide text-white backdrop-blur">{r.reportId}</span>
              <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 text-xs font-semibold text-soft">
                <Icon name="faLocationDot" className="text-bright" /> {r.area}
              </span>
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
