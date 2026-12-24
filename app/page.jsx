'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { IMAGES, CATEGORIES, AREAS } from '@/lib/constants';
import { Header, Footer } from '@/components/chrome';
import { Icon, Reveal, CountUp } from '@/components/ui';
import {
  useStats, useReports, StatsBand, Workflow, CategoryGrid, FaqList, FAQS, FinalCta, RecentReports,
} from '@/components/Public';
import { ChartCard, CategoryBar, MonthlyArea } from '@/components/Charts';

const SafetyMap = dynamic(() => import('@/components/SafetyMap'), { ssr: false });

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Magnetic-ish CTA: drifts a few px toward the pointer, springs back on leave.
   Pointer-fine + motion-safe only; the link itself never moves out of reach. */
function Magnetic({ children, className = '' }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let gsap;
    let cancelled = false;
    (async () => { gsap = (await import('gsap')).default; })();
    const move = (e) => {
      if (!gsap || cancelled) return;
      const r = el.getBoundingClientRect();
      gsap.to(el, {
        x: (e.clientX - r.left - r.width / 2) * 0.16,
        y: (e.clientY - r.top - r.height / 2) * 0.28,
        duration: 0.45, ease: 'power3.out',
      });
    };
    const leave = () => { if (gsap) gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.45)' }); };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      cancelled = true;
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    };
  }, []);
  return <span ref={ref} className={`inline-block ${className}`}>{children}</span>;
}

/* Split a headline line into chars for the GSAP stagger reveal.
   The full text stays available to assistive tech via aria-label on the h1. */
function SplitLine({ text, className = '' }) {
  return (
    <span aria-hidden="true" className={`block overflow-hidden whitespace-nowrap pb-[0.08em] ${className}`}>
      {text.split('').map((ch, i) => (
        <span key={i} className="hero-char inline-block will-change-transform">
          {ch === ' ' ? ' ' : ch}
        </span>
      ))}
    </span>
  );
}

/* ================= 01 · Cinematic hero ================= */
function Hero({ stats }) {
  const ref = useRef(null);
  useEffect(() => {
    let ctx;
    let cancelled = false;
    (async () => {
      if (reducedMotion()) return;
      const gsap = (await import('gsap')).default;
      const { ScrollTrigger } = await import('gsap/ScrollTrigger');
      if (cancelled || !ref.current) return;
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        tl.fromTo('.hero-bg', { scale: 1.14 }, { scale: 1, duration: 2.4, ease: 'power2.out' }, 0)
          .fromTo('.hero-char',
            { yPercent: 118, rotate: 4 },
            { yPercent: 0, rotate: 0, duration: 1.05, stagger: 0.028, ease: 'power4.out' }, 0.3)
          .fromTo('.hero-rule', { scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: 'power3.inOut' }, 0.85)
          .fromTo('.hero-fade',
            { opacity: 0, y: 28 },
            { opacity: 1, y: 0, duration: 0.9, stagger: 0.12 }, 0.95)
          .fromTo('.hero-card',
            { opacity: 0, y: 40, rotate: 1.6 },
            { opacity: 1, y: 0, rotate: 0, duration: 1, stagger: 0.15 }, 1.15)
          .fromTo('.hero-scroll', { opacity: 0 }, { opacity: 1, duration: 0.8 }, 1.7);
        /* restrained parallax: image drifts, copy lifts slightly faster */
        gsap.to('.hero-bg', {
          yPercent: 12, ease: 'none',
          scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: true },
        });
        gsap.to('.hero-copy', {
          yPercent: -6, opacity: 0.35, ease: 'none',
          scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: true },
        });
      }, ref);
    })();
    return () => { cancelled = true; ctx?.revert(); };
  }, []);

  return (
    <section ref={ref} className="noise relative overflow-hidden bg-[#050505]">
      <div className="absolute inset-0" aria-hidden="true">
        <div className="hero-bg absolute -inset-y-24 inset-x-0">
          <Image src={IMAGES.hero} alt="" fill priority className="object-cover" sizes="100vw" />
        </div>
        <div className="hero-vignette absolute inset-0" />
        <div className="crimson-glow absolute inset-0" />
        <div className="grid-pattern absolute inset-0 opacity-35" />
        {/* giant outlined backdrop word */}
        <p className="text-outline absolute -right-4 top-24 hidden select-none font-display text-[13rem] font-bold leading-none tracking-mega opacity-40 lg:block">
          SRK
        </p>
      </div>

      <div className="hero-copy relative mx-auto max-w-shell px-4 pb-16 pt-36 sm:px-6 sm:pt-44 lg:px-10 lg:pb-24 lg:pt-48">
        <div className="grid items-end gap-12 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <p className="hero-fade eyebrow">
              <span aria-hidden="true" className="pulse-dot h-1.5 w-1.5 rounded-full bg-bright" />
              Report · Respond · Protect
            </p>
            <h1 aria-label="Safer Streets. Smarter Karachi."
              className="hero-title-glow mt-6 font-display text-[clamp(1.55rem,8.4vw,4.9rem)] font-bold leading-[0.98] tracking-mega text-white">
              <SplitLine text="SAFER STREETS." />
              <SplitLine text="SMARTER KARACHI." className="text-bright" />
            </h1>
            <div aria-hidden="true" className="hero-rule mt-7 h-[3px] w-40 origin-left rounded-full bg-gradient-to-r from-crimson to-bright" />
            <p className="hero-fade mt-6 max-w-xl text-base leading-relaxed text-soft/90 sm:text-lg">
              Report road hazards, identify dangerous locations and help communities coordinate
              faster safety improvements — tracked from first photo to verified repair.
            </p>
            <div className="hero-fade mt-9 flex flex-wrap items-center gap-3.5">
              <Magnetic>
                <Link href="/register" className="btn-primary btn-lg">
                  <Icon name="faTriangleExclamation" /> Report a Hazard
                </Link>
              </Magnetic>
              <Magnetic>
                <Link href="/safety-map" className="btn-outline btn-lg backdrop-blur-sm">
                  <Icon name="faMapLocationDot" className="text-bright" /> Explore Safety Map
                </Link>
              </Magnetic>
            </div>
            <div className="hero-fade mt-10 flex flex-wrap gap-x-7 gap-y-2.5 text-sm text-soft/85">
              {['Photo evidence + map pin', 'Authority verification', 'Verified resolution only'].map((item) => (
                <span key={item} className="inline-flex items-center gap-2">
                  <Icon name="faCircleCheck" className="text-bright" />{item}
                </span>
              ))}
            </div>
            {stats && (
              <p className="hero-fade mt-8 inline-flex flex-wrap items-center gap-x-3 gap-y-1 rounded-full border border-white/15 bg-black/45 px-4 py-2 text-xs font-semibold text-soft backdrop-blur-md" role="status">
                <span aria-hidden="true" className="pulse-dot h-2 w-2 rounded-full bg-bright" />
                Live platform record:
                <span><CountUp value={stats.totalReports} /> reports</span>
                <span aria-hidden="true" className="text-muted">·</span>
                <span><CountUp value={stats.resolvedReports} /> verified resolved</span>
                <span aria-hidden="true" className="text-muted">·</span>
                <span><CountUp value={stats.areasCovered} /> areas covered</span>
              </p>
            )}
          </div>

          <div className="grid gap-4">
            {[
              ['faCamera', 'Citizen Reporting', 'Multi-step reports with GPS pin, evidence, duplicate warning and a unique SRK ID.'],
              ['faBuildingShield', 'Authority Coordination', 'Verify, prioritise, assign field teams and approve only proven resolutions.'],
              ['faRoute', 'Safe Route Assistance', 'Compare OSRM routes with known hazards near each path — never a false guarantee.'],
            ].map(([icon, title, body], i) => (
              <article key={title}
                className={`hero-card group card-glass p-5 transition duration-500 hover:border-crimson/60 ${i === 1 ? 'lg:ml-10' : ''} ${i === 2 ? 'lg:ml-20' : ''}`}>
                <div className="flex gap-4">
                  <span className="icon-tile-solid"><Icon name={icon} /></span>
                  <span>
                    <h2 className="font-display font-bold text-white">{title}</h2>
                    <p className="mt-1 text-sm leading-relaxed text-soft/75">{body}</p>
                  </span>
                  <span aria-hidden="true" className="index-num ml-auto text-3xl">{String(i + 1).padStart(2, '0')}</span>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="hero-scroll mt-16 hidden items-center gap-3 text-muted lg:flex" aria-hidden="true">
          <span className="flex h-9 w-6 items-start justify-center rounded-full border border-line p-1.5">
            <span className="pulse-dot h-2 w-1 rounded-full bg-bright" />
          </span>
          <span className="font-heading text-[11px] font-bold uppercase tracking-eyebrow">Scroll — the city is reporting</span>
          <span className="hairline flex-1" />
          <span className="relative flex h-16 w-16 shrink-0 items-center justify-center">
            <svg viewBox="0 0 100 100" className="spin-slow absolute inset-0 h-full w-full" aria-hidden="true">
              <defs><path id="srk-circle" d="M 50,50 m -38,0 a 38,38 0 1,1 76,0 a 38,38 0 1,1 -76,0" /></defs>
              <text className="fill-soft/70 font-heading text-[10.5px] font-bold uppercase" letterSpacing="3.5">
                <textPath href="#srk-circle">Report · Respond · Protect · Karachi ·</textPath>
              </text>
            </svg>
            <Icon name="faShieldHalved" className="text-lg text-bright" />
          </span>
          <span className="font-heading text-[11px] font-bold uppercase tracking-eyebrow">Karachi · 14 areas</span>
        </div>
      </div>
    </section>
  );
}

/* ================= 02 · Hazard ticker ================= */
function HazardTicker() {
  const items = CATEGORIES.map((c) => c.name);
  const row = (hidden) => (
    <div aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {items.map((name) => (
        <span key={name} className="flex items-center gap-6 pr-6 font-display text-sm font-bold uppercase tracking-wider text-soft/80">
          {name}
          <Icon name="faTriangleExclamation" className="text-xs text-crimson" />
        </span>
      ))}
    </div>
  );
  return (
    <div className="marquee mask-fade-x overflow-hidden border-b border-line bg-onyx py-4" aria-label="Hazard categories citizens can report">
      <div className="marquee-track flex w-max">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}

/* ================= Portal command strip ================= */
function PortalStrip() {
  const portals = [
    ['faUser', 'Citizen Portal', 'Report hazards, track repairs, save locations.', '01'],
    ['faLandmark', 'Authority Control', 'Verify reports, set priority, assign teams.', '02'],
    ['faHelmetSafety', 'Field Operations', 'Accept tasks, submit before/after proof.', '03'],
    ['faCrown', 'Super Admin', 'Users, roles, analytics and audit command.', '04'],
  ];
  return (
    <section aria-label="Four role portals" className="relative overflow-hidden border-b border-line bg-[#0A0A0A]">
      <div aria-hidden="true" className="crimson-glow pointer-events-none absolute inset-0 opacity-70" />
      <div className="relative mx-auto max-w-shell px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow-plain"><Icon name="faBolt" /> One platform · Four portals</p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Every role. <span className="text-bright">One command system.</span>
            </h2>
          </div>
          <Link href="/login" className="btn-outline btn-sm">
            <Icon name="faBolt" className="text-bright" /> Try one-tap demo login
          </Link>
        </Reveal>
        <div className="mt-8 grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
          {portals.map(([icon, title, body, num], i) => (
            <Reveal key={title} delay={i * 0.08}>
              <Link href="/login"
                className="group relative block h-full overflow-hidden rounded-3xl border border-line bg-onyx/80 p-5 transition duration-500 hover:-translate-y-1 hover:border-crimson/70 hover:shadow-crimson focus-visible:outline focus-visible:outline-2 focus-visible:outline-crimson">
                <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-crimson to-bright transition duration-500 group-hover:scale-x-100" />
                <span className="flex items-start justify-between">
                  <span className="icon-tile"><Icon name={icon} /></span>
                  <span aria-hidden="true" className="index-num text-3xl">{num}</span>
                </span>
                <span className="mt-4 block font-display text-lg font-bold text-white">{title}</span>
                <span className="mt-1 block text-sm leading-relaxed text-muted">{body}</span>
                <span className="mt-4 flex items-center gap-1.5 font-heading text-[11px] font-bold uppercase tracking-wider text-bright">
                  Enter portal <Icon name="faArrowRight" className="text-[9px] transition group-hover:translate-x-1" />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* Section heading with editorial index */
function SectionHead({ index, eyebrow, icon = 'faShieldHalved', title, accent, body, align = 'left', action }) {
  const centered = align === 'center';
  return (
    <Reveal className={centered ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'}>
      <p className={`eyebrow-plain ${centered ? 'justify-center' : ''}`}>
        <span aria-hidden="true" className="font-display text-bright">{index}</span>
        <Icon name={icon} /> {eyebrow}
      </p>
      <h2 className="section-title mt-5">{title} {accent && <span className="text-bright">{accent}</span>}</h2>
      {body && <p className="lead mt-4">{body}</p>}
      {action}
    </Reveal>
  );
}

/* Editorial split with masked, parallax image */
function EditorialSplit({ index, eyebrow, title, accent, body, bullets, image, imageAlt, cta, reverse = false, dark = false }) {
  const ref = useRef(null);
  useEffect(() => {
    let ctx;
    let cancelled = false;
    (async () => {
      if (reducedMotion()) return;
      const gsap = (await import('gsap')).default;
      const { ScrollTrigger } = await import('gsap/ScrollTrigger');
      if (cancelled || !ref.current) return;
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        gsap.fromTo('.split-img', { yPercent: -7 }, {
          yPercent: 7, ease: 'none',
          scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: true },
        });
        gsap.fromTo('.split-frame',
          { clipPath: 'inset(0 0 100% 0 round 28px)' },
          {
            clipPath: 'inset(0 0 0% 0 round 28px)', duration: 1.2, ease: 'power3.inOut',
            scrollTrigger: { trigger: ref.current, start: 'top 78%', once: true },
          });
      }, ref);
    })();
    return () => { cancelled = true; ctx?.revert(); };
  }, []);

  return (
    <section ref={ref} className={`relative overflow-hidden ${dark ? 'bg-charcoal' : 'bg-onyx'}`}>
      {dark && <div aria-hidden="true" className="grid-pattern-fine pointer-events-none absolute inset-0 opacity-60" />}
      <div className="relative mx-auto grid max-w-shell items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-10 lg:py-28">
        <Reveal className={reverse ? 'lg:order-2' : ''}>
          <p className="eyebrow-plain">
            <span aria-hidden="true" className="font-display text-bright">{index}</span> {eyebrow}
          </p>
          <h2 className="section-title mt-5">{title} {accent && <span className="text-bright">{accent}</span>}</h2>
          <p className="lead mt-4">{body}</p>
          <ul className="mt-7 space-y-3.5">
            {bullets.map((b, i) => (
              <li key={b} className="flex gap-3.5 text-sm leading-relaxed text-soft">
                <span aria-hidden="true" className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-crimson/50 bg-crimson/10 font-display text-[11px] font-bold text-bright">
                  {i + 1}
                </span>
                {b}
              </li>
            ))}
          </ul>
          {cta && (
            <Magnetic className="mt-9">
              <Link href={cta[1]} className="btn-primary">{cta[0]} <Icon name="faArrowRight" /></Link>
            </Magnetic>
          )}
        </Reveal>
        <Reveal delay={0.12} className={reverse ? 'lg:order-1' : ''}>
          <div className="split-frame group relative aspect-[4/3] overflow-hidden rounded-[28px] border border-line shadow-lift">
            <div className="split-img absolute -inset-y-14 inset-x-0">
              <Image src={image} alt={imageAlt} fill
                className="object-cover transition duration-700 ease-cinematic group-hover:scale-105"
                sizes="(max-width:1024px) 100vw, 50vw" />
            </div>
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/10" />
            <span className="absolute bottom-5 left-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/55 px-4 py-1.5 font-heading text-xs font-bold text-white backdrop-blur">
              <Icon name="faShieldHalved" className="text-bright" /> {eyebrow}
            </span>
            <span aria-hidden="true" className="index-num absolute right-5 top-4 text-6xl">{index}</span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default function HomePage() {
  const statsData = useStats();
  const reports = useReports(60);
  const stats = statsData?.stats;
  const byArea = [...(statsData?.byArea || [])].sort((a, b) => b.value - a.value).slice(0, 6);
  const maxArea = Math.max(1, ...byArea.map((a) => a.value));
  const byCategory = [...(statsData?.byCategory || [])].sort((a, b) => b.value - a.value);
  const topCategory = byCategory[0];

  return (
    <>
      <Header />
      <main>
        {/* 01 · Hero */}
        <Hero stats={stats} />
        {/* 02 · Ticker */}
        <HazardTicker />
        <PortalStrip />
        {/* 03 · Live stats */}
        <StatsBand stats={stats} />

        {/* 04 · Platform overview — asymmetric bento */}
        <section className="relative overflow-hidden bg-onyx" aria-label="Platform overview">
          <div aria-hidden="true" className="crimson-glow-left pointer-events-none absolute inset-0" />
          <div className="relative mx-auto max-w-shell px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
            <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
              <div className="lg:sticky lg:top-28 lg:self-start">
                <SectionHead index="04" eyebrow="Platform Overview" icon="faCity"
                  title="One platform from" accent="first report to verified repair."
                  body="SafeRoute Karachi connects four portals — Citizen, Municipal Authority, Field Team and Super Admin — around a single tracked workflow. Every status change is permission-checked, timestamped, notified and auditable. Nothing is declared resolved without verified evidence." />
                <Reveal delay={0.1}>
                  <Link href="/about" className="btn-secondary mt-8">
                    About the platform <Icon name="faArrowRight" className="text-bright" />
                  </Link>
                </Reveal>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  ['faUser', 'Citizen Portal', 'Report hazards, track status history, save locations and get notified at every step.', '/register', 'sm:col-span-2'],
                  ['faBuildingShield', 'Municipal Authority', 'Review evidence, verify reports, set priority, assign teams and approve resolutions.', '/how-it-works', ''],
                  ['faScrewdriverWrench', 'Field Team Portal', 'Accept tasks, navigate to site, document before/after proof and submit completion.', '/features', ''],
                  ['faGaugeHigh', 'Super Admin', 'Govern users, roles, categories, areas, AI settings, integrations and audit logs.', '/features', 'sm:col-span-2'],
                ].map(([icon, title, body, href, span], i) => (
                  <Reveal key={title} delay={i * 0.07} className={span}>
                    <Link href={href}
                      className="group relative block h-full overflow-hidden rounded-3xl border border-line bg-charcoal p-6 transition-all duration-500 ease-cinematic hover:-translate-y-1.5 hover:border-crimson/60 sm:p-7">
                      <span aria-hidden="true" className="index-num absolute -right-1 -top-2 text-6xl">{String(i + 1).padStart(2, '0')}</span>
                      <span className="icon-tile relative"><Icon name={icon} /></span>
                      <h3 className="relative mt-4 font-display text-lg font-bold text-white">{title}</h3>
                      <p className="relative mt-1.5 max-w-md text-sm leading-relaxed text-muted">{body}</p>
                      <p className="relative mt-4 inline-flex items-center gap-2 font-heading text-xs font-bold text-bright">
                        Explore <Icon name="faArrowRight" className="text-[10px] transition-transform duration-300 group-hover:translate-x-1.5" />
                      </p>
                    </Link>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 05 · How it works — connected timeline */}
        <section className="border-y border-line bg-charcoal" aria-label="How it works">
          <div className="mx-auto max-w-shell px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
            <SectionHead index="05" eyebrow="How It Works" icon="faListCheck" align="center"
              title="Report. Respond." accent="Protect."
              body="A transparent five-step workflow every citizen can follow in real time." />
            <div className="mt-14"><Workflow dark /></div>
            <Reveal className="mt-10 text-center">
              <Link href="/how-it-works" className="btn-secondary">
                Full workflow guide <Icon name="faArrowRight" className="text-bright" />
              </Link>
            </Reveal>
          </div>
        </section>

        {/* 06 · Hazard categories */}
        <section className="bg-onyx" aria-label="Common road hazards">
          <div className="mx-auto max-w-shell px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <SectionHead index="06" eyebrow="Common Road Hazards" icon="faTriangleExclamation"
                title="Fourteen ways Karachi streets" accent="need your eyes."
                body={topCategory
                  ? `Right now, “${topCategory.name}” is the most reported category on the platform, with ${topCategory.value} recorded report${topCategory.value === 1 ? '' : 's'}.`
                  : 'Live category counts load from platform records.'} />
              <Reveal delay={0.08}>
                <Link href="/features" className="btn-secondary">All Features <Icon name="faArrowRight" className="text-bright" /></Link>
              </Reveal>
            </div>
            <div className="mt-12"><CategoryGrid limit={8} /></div>
          </div>
        </section>

        {/* 07 · Interactive safety map */}
        <section className="relative overflow-hidden border-y border-line bg-charcoal" aria-label="Interactive safety map">
          <div aria-hidden="true" className="grid-pattern-fine pointer-events-none absolute inset-0 opacity-50" />
          <div className="relative mx-auto max-w-shell px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <SectionHead index="07" eyebrow="Interactive Safety Map" icon="faMapLocationDot"
                title="Dangerous locations," accent="visible at a glance."
                body="Real reported hazards on OpenStreetMap with clustering, severity pins, risk zones and verified-resolved markers. Filter by category, status, severity, area and date." />
              <Reveal delay={0.08}>
                <Magnetic>
                  <Link href="/safety-map" className="btn-primary">Open Full Map <Icon name="faArrowRight" /></Link>
                </Magnetic>
              </Reveal>
            </div>
            <Reveal className="mt-10">
              <div className="overflow-hidden rounded-[28px] border border-line shadow-lift">
                <SafetyMap reports={reports} height="520px" />
              </div>
              <p className="mt-4 flex flex-wrap items-center gap-2 text-xs text-muted">
                <span aria-hidden="true" className="pulse-dot h-1.5 w-1.5 rounded-full bg-bright" />
                Showing {reports.length} community-reported hazards from live platform records.
                White pins are verified resolved; unverified reports are labelled by status.
              </p>
            </Reveal>
          </div>
        </section>

        {/* 08 · Citizen reporting — editorial split */}
        <EditorialSplit
          index="08"
          eyebrow="Citizen Reporting"
          title="Two minutes to report."
          accent="A lifetime of safer streets."
          body="A premium multi-step form guides citizens through category, map pin, photo evidence and review — with duplicate warnings so effort focuses on the original report instead of splitting it."
          bullets={[
            'GPS or manual map pin with area, street and landmark',
            'Photo evidence with preview; optional video link',
            'Unique SRK report ID and live status history',
            'In-app notifications at every workflow step',
          ]}
          image={IMAGES.crossing}
          imageAlt="Pedestrian crossing in a city street"
          cta={['Start Reporting', '/register']}
        />

        {/* 09 · AI hazard intelligence — reversed split */}
        <EditorialSplit
          index="09" dark reverse
          eyebrow="AI Hazard Intelligence"
          title="AI suggests."
          accent="Humans decide."
          body="OpenRouter-powered analysis classifies hazards, recommends severity, improves descriptions and surfaces similar reports. When no AI key is configured, a clearly-labelled basic keyword suggestion runs instead — never fake AI."
          bullets={[
            'Category + severity suggestions with confidence where supported',
            'Pothole and road-damage image analysis when configured',
            'Similar-report detection to reduce duplicates',
            'AI never closes complaints or certifies locations as safe',
          ]}
          image={IMAGES.camera}
          imageAlt="Camera capturing street evidence for analysis"
          cta={['Explore Features', '/features']}
        />

        {/* 10 · Authority coordination — editorial split */}
        <EditorialSplit
          index="10"
          eyebrow="Authority Coordination"
          title="From inbox chaos"
          accent="to a priority queue."
          body="Municipal officers verify evidence, reject with reasons, merge duplicates, set Critical-to-Low priority, assign field teams with target dates and keep internal notes — every action audited."
          bullets={[
            'Incoming complaints with evidence inspection',
            'Priority queue, duplicate management and target dates',
            'Completion-evidence review before verified resolution',
            'Analytics by category, area, status and response time',
          ]}
          image={IMAGES.downtown}
          imageAlt="City centre streets coordinated by municipal teams"
          cta={['How It Works', '/how-it-works']}
        />

        {/* 11 · Field team management — reversed split */}
        <EditorialSplit
          index="11" dark reverse
          eyebrow="Field Team Management"
          title="Clear tasks."
          accent="Proven work."
          body="Field teams see only their assignments, accept or request reassignment, navigate to the pinned location, update progress and submit before/after completion proof for verification."
          bullets={[
            'Assigned → Accepted → In Progress → Awaiting Verification → Verified Resolved',
            'Before/after photo evidence on every task',
            'Unable-to-complete and reassignment requests with reasons',
            'Today view, current task and completed history',
          ]}
          image={IMAGES.bus}
          imageAlt="City transport and road operations"
          cta={['See Safety Reports', '/safety-reports']}
        />

        {/* 12 · Verified resolution — status lifecycle strip */}
        <section className="relative overflow-hidden bg-onyx" aria-label="Verified resolution process">
          <div aria-hidden="true" className="crimson-glow pointer-events-none absolute inset-0 opacity-50" />
          <div className="relative mx-auto max-w-shell px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
            <SectionHead index="12" eyebrow="Verified Resolution Process" icon="faShieldHalved" align="center"
              title="Resolved means" accent="proven resolved."
              body="Every report moves through an honest, auditable lifecycle. Rejected, Duplicate, On Hold and Reopened states keep the record truthful at every branch." />
            <Reveal className="mt-12">
              <ol className="flex flex-wrap items-center justify-center gap-2" aria-label="Report status lifecycle">
                {['Submitted', 'Under Review', 'Verified', 'Assigned', 'In Progress', 'Work Completed', 'Awaiting Verification', 'Resolved'].map((s, i, arr) => (
                  <li key={s} className="flex items-center gap-2">
                    <span className={`rounded-full border px-3.5 py-1.5 font-heading text-xs font-bold ${
                      s === 'Resolved'
                        ? 'border-white bg-white text-onyx'
                        : 'border-crimson/40 bg-crimson/10 text-soft'}`}>
                      {s}
                    </span>
                    {i < arr.length - 1 && <Icon name="faArrowRight" className="text-[10px] text-crimson" aria-hidden="true" />}
                  </li>
                ))}
              </ol>
            </Reveal>
            <div className="mt-12 grid gap-4 md:grid-cols-3">
              {[
                ['faCamera', 'Evidence First', 'Citizen photos at submission and field-team before/after proof at completion.'],
                ['faEye', 'Human Verification', 'Authority officers inspect completion evidence before approving resolution.'],
                ['faScroll', 'Full Audit Trail', 'Every transition records who acted, when, and why — visible in status history.'],
              ].map(([icon, title, body], i) => (
                <Reveal key={title} delay={i * 0.08} className={i === 1 ? 'md:-translate-y-4' : ''}>
                  <article className="group relative h-full overflow-hidden rounded-3xl border border-line bg-charcoal p-7 text-center transition-all duration-500 ease-cinematic hover:border-crimson/60">
                    <span aria-hidden="true" className="index-num absolute -right-1 -top-2 text-6xl">{String(i + 1).padStart(2, '0')}</span>
                    <span className="icon-tile-solid relative mx-auto !h-14 !w-14 !rounded-3xl text-xl transition duration-500 group-hover:-rotate-6">
                      <Icon name={icon} />
                    </span>
                    <h3 className="relative mt-4 font-display font-bold text-white">{title}</h3>
                    <p className="relative mt-1.5 text-sm leading-relaxed text-muted">{body}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* 13 · Community impact + safety insights — data viz */}
        <section className="border-y border-line bg-charcoal" aria-label="Community impact and safety insights">
          <div className="mx-auto max-w-shell px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
            <SectionHead index="13" eyebrow="Community Impact · Safety Insights" icon="faUsers"
              title="Karachi reporting," accent="Karachi improving."
              body={stats
                ? `${stats.citizens} registered citizens and ${stats.fieldTeams} field teams are already part of the platform, with a ${stats.resolutionRate}% verified-resolution rate across recorded reports.`
                : 'Live community impact figures load from platform records.'} />
            {statsData && (
              <div className="mt-12 grid gap-5 xl:grid-cols-2">
                <Reveal><ChartCard title="Reports by Category" subtitle="What Karachi reports most"><CategoryBar data={statsData.byCategory} /></ChartCard></Reveal>
                <Reveal delay={0.1}><ChartCard title="Monthly Trend" subtitle="Submitted vs verified resolved"><MonthlyArea data={statsData.monthly} /></ChartCard></Reveal>
              </div>
            )}
            <div className="mt-12 grid gap-5 lg:grid-cols-[1.2fr_1fr]">
              {/* area concentration bars — real byArea data */}
              <Reveal>
                <article className="card h-full p-6 sm:p-8" aria-label="Reports by area">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <h3 className="font-display text-xl font-bold text-white">Where reports concentrate</h3>
                      <p className="mt-1 text-sm text-muted">Top areas by recorded hazard reports — live platform data.</p>
                    </div>
                    <Link href="/safety-map" className="text-sm font-bold text-bright transition hover:text-white">
                      Open map →
                    </Link>
                  </div>
                  {byArea.length ? (
                    <ul className="mt-7 space-y-4">
                      {byArea.map((a) => (
                        <li key={a.name}>
                          <div className="flex items-baseline justify-between gap-3 text-sm">
                            <Link href={`/safety-map?area=${encodeURIComponent(a.name)}`}
                              className="font-semibold text-soft transition hover:text-bright">
                              {a.name}
                            </Link>
                            <span className="font-display font-bold text-white">{a.value}</span>
                          </div>
                          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-deep" role="img"
                            aria-label={`${a.name}: ${a.value} reports`}>
                            <div className="data-bar" style={{ width: `${Math.max(4, (a.value / maxArea) * 100)}%` }} />
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-7 text-sm text-muted">Area data loads from live platform records.</p>
                  )}
                </article>
              </Reveal>
              {/* coverage index — the 14 areas, linked to the map */}
              <Reveal delay={0.1}>
                <article className="card relative h-full overflow-hidden p-6 sm:p-8" aria-label="Areas covered">
                  <div aria-hidden="true" className="grid-pattern-fine pointer-events-none absolute inset-0 opacity-60" />
                  <div className="relative">
                    <h3 className="font-display text-xl font-bold text-white">Fourteen areas, one map</h3>
                    <p className="mt-1 text-sm text-muted">Jump straight to any neighbourhood on the safety map.</p>
                    <ul className="mt-6 flex flex-wrap gap-2">
                      {AREAS.map((a) => (
                        <li key={a.name}>
                          <Link href={`/safety-map?area=${encodeURIComponent(a.name)}`} className="chip">
                            <Icon name="faLocationDot" className="text-bright" /> {a.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              </Reveal>
            </div>
          </div>
        </section>

        {/* 14 · Latest community reports + honest voices */}
        <section className="bg-onyx" aria-label="Latest community reports">
          <div className="mx-auto max-w-shell px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <SectionHead index="14" eyebrow="Latest Community Reports" icon="faClipboardList"
                title="Fresh from" accent="Karachi's streets." />
              <Reveal delay={0.08}>
                <Link href="/safety-reports" className="btn-secondary">
                  All safety reports <Icon name="faArrowRight" className="text-bright" />
                </Link>
              </Reveal>
            </div>
            <div className="mt-12"><RecentReports limit={6} /></div>
            <Reveal className="card-accent relative mt-12 overflow-hidden p-7 sm:p-9">
              <div aria-hidden="true" className="diagonal-stripes pointer-events-none absolute inset-y-0 right-0 w-40 opacity-40" />
              <div className="relative flex flex-wrap items-center justify-between gap-6">
                <div className="max-w-2xl">
                  <h3 className="font-display text-2xl font-bold text-white">Community voices, honestly labelled</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    We do not publish invented testimonials. As citizens use SafeRoute Karachi, genuine
                    feedback gathered with consent will appear here. Until then, the live report record
                    above is our proof of work.
                  </p>
                </div>
                <Link href="/contact" className="btn-secondary">Share Feedback <Icon name="faArrowRight" className="text-bright" /></Link>
              </div>
            </Reveal>
          </div>
        </section>

        {/* 15 · FAQ */}
        <section className="border-t border-line bg-charcoal" aria-label="Frequently asked questions">
          <div className="mx-auto grid max-w-shell gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1fr_1.6fr] lg:px-10 lg:py-28">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <SectionHead index="15" eyebrow="FAQ" icon="faCircleQuestion"
                title="Questions," accent="answered clearly."
                body="How reporting, verification, AI suggestions and route assistance really work — no fine print." />
              <Reveal delay={0.1}>
                <Link href="/faq" className="btn-secondary mt-8">
                  Read All FAQs <Icon name="faArrowRight" className="text-bright" />
                </Link>
              </Reveal>
            </div>
            <Reveal delay={0.08}><FaqList items={FAQS.slice(0, 6)} /></Reveal>
          </div>
        </section>

        {/* 16 · Final CTA */}
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
