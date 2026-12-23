'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { IMAGES } from '@/lib/constants';
import { Header, Footer } from '@/components/chrome';
import { Icon, Reveal } from '@/components/ui';
import {
  useStats, useReports, StatsBand, Workflow, CategoryGrid, FaqList, FAQS, FinalCta, RecentReports,
} from '@/components/Public';
import { ChartCard, CategoryBar, MonthlyArea } from '@/components/Charts';

const SafetyMap = dynamic(() => import('@/components/SafetyMap'), { ssr: false });

function Hero() {
  const ref = useRef(null);
  useEffect(() => {
    let ctx;
    (async () => {
      const gsap = (await import('gsap')).default;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      ctx = gsap.context(() => {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        tl.fromTo('.hero-bg', { scale: 1.12 }, { scale: 1, duration: 2.2, ease: 'power2.out' }, 0)
          .fromTo('.hero-line span', { yPercent: 115 }, { yPercent: 0, duration: 1, stagger: 0.14 }, 0.25)
          .fromTo('.hero-fade', { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.85, stagger: 0.12 }, 0.7)
          .fromTo('.hero-card', { opacity: 0, y: 34, rotate: 1.5 }, { opacity: 1, y: 0, rotate: 0, duration: 0.95, stagger: 0.14 }, 0.95);
        gsap.to('.hero-bg', {
          yPercent: 10, ease: 'none',
          scrollTrigger: undefined,
        });
      }, ref);
    })();
    return () => ctx?.revert();
  }, []);

  return (
    <section ref={ref} className="relative overflow-hidden">
      <div className="absolute inset-0">
        <div className="hero-bg absolute inset-0">
          <Image src={IMAGES.hero} alt="Karachi city skyline and roads at dusk" fill priority className="object-cover" sizes="100vw" />
        </div>
        <div className="hero-vignette absolute inset-0" />
        <div className="crimson-glow absolute inset-0" />
      </div>
      <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-40 sm:px-6 sm:pt-48 lg:px-8 lg:pb-28">
        <div className="grid items-end gap-12 lg:grid-cols-[1.25fr_1fr]">
          <div>
            <p className="hero-fade eyebrow"><Icon name="faShieldHalved" /> Report · Respond · Protect</p>
            <h1 className="mt-6 font-display text-[44px] font-bold leading-[1.02] tracking-tight text-white sm:text-6xl lg:text-7xl">
              <span className="hero-line block overflow-hidden pb-1"><span className="block">Safer Streets.</span></span>
              <span className="hero-line block overflow-hidden pb-2"><span className="block text-bright">Smarter Karachi.</span></span>
            </h1>
            <p className="hero-fade mt-5 max-w-xl text-base leading-relaxed text-soft/88 sm:text-lg">
              Report road hazards, identify dangerous locations and help communities coordinate
              faster safety improvements.
            </p>
            <div className="hero-fade mt-8 flex flex-wrap gap-3.5">
              <Link href="/register" className="btn-primary !px-8 !py-4 !text-base">
                <Icon name="faTriangleExclamation" /> Report a Hazard
              </Link>
              <Link href="/safety-map" className="btn-secondary !px-8 !py-4 !text-base">
                <Icon name="faMapLocationDot" className="text-bright" /> Explore Safety Map
              </Link>
            </div>
            <div className="hero-fade mt-9 flex flex-wrap gap-x-7 gap-y-2.5 text-sm text-soft/80">
              {['Photo evidence + map pin', 'Authority verification', 'Verified resolution only'].map((item) => (
                <span key={item} className="inline-flex items-center gap-2">
                  <Icon name="faCircleCheck" className="text-bright" />{item}
                </span>
              ))}
            </div>
          </div>
          <div className="grid gap-4">
            {[
              ['faCamera', 'Citizen Reporting', 'Multi-step reports with GPS pin, evidence, duplicate warning and a unique SRK ID.'],
              ['faBuildingShield', 'Authority Coordination', 'Verify, prioritise, assign field teams and approve only proven resolutions.'],
              ['faRoute', 'Safe Route Assistance', 'Compare OSRM routes with known hazards near each path — never a false guarantee.'],
            ].map(([icon, title, body]) => (
              <article key={title} className="hero-card rounded-3xl border border-white/14 bg-black/55 p-5 shadow-premium backdrop-blur-md transition hover:border-crimson/60">
                <div className="flex gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-crimson text-white shadow-crimson">
                    <Icon name={icon} />
                  </span>
                  <span>
                    <h2 className="font-display font-bold text-white">{title}</h2>
                    <p className="mt-1 text-sm leading-relaxed text-soft/75">{body}</p>
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function SplitSection({ eyebrow, title, accent, body, bullets, image, imageAlt, cta, reverse = false, dark = false }) {
  return (
    <section className={dark ? 'bg-charcoal' : 'bg-onyx'}>
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
        <Reveal className={reverse ? 'lg:order-2' : ''}>
          <p className="eyebrow"><Icon name="faShieldHalved" /> {eyebrow}</p>
          <h2 className="section-title mt-5">{title} {accent && <span className="text-bright">{accent}</span>}</h2>
          <p className="mt-4 leading-relaxed text-muted">{body}</p>
          <ul className="mt-6 space-y-3">
            {bullets.map((b) => (
              <li key={b} className="flex gap-3 text-sm leading-relaxed text-soft">
                <Icon name="faCircleCheck" className="mt-0.5 shrink-0 text-bright" />{b}
              </li>
            ))}
          </ul>
          {cta && <Link href={cta[1]} className="btn-primary mt-8">{cta[0]} <Icon name="faArrowRight" /></Link>}
        </Reveal>
        <Reveal delay={0.12} className={reverse ? 'lg:order-1' : ''}>
          <div className="group relative overflow-hidden rounded-[28px] border border-line shadow-premium">
            <Image src={image} alt={imageAlt} width={1200} height={900}
              className="aspect-[4/3] w-full object-cover transition duration-700 group-hover:scale-105" sizes="(max-width:1024px) 100vw, 50vw" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
            <span className="absolute bottom-5 left-5 rounded-full border border-white/25 bg-black/55 px-4 py-1.5 font-heading text-xs font-bold text-white backdrop-blur">
              {eyebrow}
            </span>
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

  return (
    <>
      <Header />
      <main>
        <Hero />
        <StatsBand stats={stats} />

        {/* Platform overview */}
        <section className="bg-onyx">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
            <Reveal className="max-w-3xl">
              <p className="eyebrow"><Icon name="faCity" /> Platform Overview</p>
              <h2 className="section-title mt-5">One platform from <span className="text-bright">first report</span> to verified repair.</h2>
              <p className="mt-4 leading-relaxed text-muted">
                SafeRoute Karachi connects four portals — Citizen, Municipal Authority, Field Team and Super Admin —
                around a single tracked workflow. Every status change is permission-checked, timestamped,
                notified and auditable. Nothing is declared resolved without verified evidence.
              </p>
            </Reveal>
            <div className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {[
                ['faUser', 'Citizen Portal', 'Report hazards, track status history, save locations and get notified at every step.', '/register'],
                ['faBuildingShield', 'Municipal Authority', 'Review evidence, verify reports, set priority, assign teams and approve resolutions.', '/how-it-works'],
                ['faScrewdriverWrench', 'Field Team Portal', 'Accept tasks, navigate to site, document before/after proof and submit completion.', '/features'],
                ['faGaugeHigh', 'Super Admin', 'Govern users, roles, categories, areas, AI settings, integrations and audit logs.', '/features'],
              ].map(([icon, title, body, href], i) => (
                <Reveal key={title} delay={i * 0.07}>
                  <Link href={href} className="group block h-full rounded-3xl border border-line bg-charcoal p-6 transition hover:-translate-y-1.5 hover:border-crimson/60">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-crimson/12 text-lg text-bright transition group-hover:bg-crimson group-hover:text-white">
                      <Icon name={icon} />
                    </span>
                    <h3 className="mt-4 font-display font-bold text-white">{title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">{body}</p>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="border-y border-line bg-charcoal">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
            <Reveal className="mx-auto max-w-3xl text-center">
              <p className="eyebrow"><Icon name="faListCheck" /> How It Works</p>
              <h2 className="section-title mt-5">Report. Respond. <span className="text-bright">Protect.</span></h2>
              <p className="mt-4 leading-relaxed text-muted">A transparent five-step workflow every citizen can follow in real time.</p>
            </Reveal>
            <div className="mt-12"><Workflow dark /></div>
          </div>
        </section>

        {/* Hazards */}
        <section className="bg-onyx">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
            <Reveal className="flex flex-wrap items-end justify-between gap-5">
              <div className="max-w-2xl">
                <p className="eyebrow"><Icon name="faTriangleExclamation" /> Common Road Hazards</p>
                <h2 className="section-title mt-5">Fourteen ways Karachi streets <span className="text-bright">need your eyes.</span></h2>
              </div>
              <Link href="/features" className="btn-secondary">All Features <Icon name="faArrowRight" className="text-bright" /></Link>
            </Reveal>
            <div className="mt-12"><CategoryGrid limit={8} /></div>
          </div>
        </section>

        {/* Map preview */}
        <section className="border-y border-line bg-charcoal">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
            <Reveal className="flex flex-wrap items-end justify-between gap-5">
              <div className="max-w-2xl">
                <p className="eyebrow"><Icon name="faMapLocationDot" /> Interactive Safety Map</p>
                <h2 className="section-title mt-5">Dangerous locations, <span className="text-bright">visible at a glance.</span></h2>
                <p className="mt-4 leading-relaxed text-muted">
                  Real reported hazards on OpenStreetMap with clustering, severity pins, risk zones and
                  verified-resolved markers. Filter by category, status, severity, area and date.
                </p>
              </div>
              <Link href="/safety-map" className="btn-primary">Open Full Map <Icon name="faArrowRight" /></Link>
            </Reveal>
            <Reveal className="mt-10">
              <SafetyMap reports={reports} height="520px" />
            </Reveal>
          </div>
        </section>

        <SplitSection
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

        <SplitSection
          dark reverse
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

        <SplitSection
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

        <SplitSection
          dark reverse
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

        {/* Verified resolution */}
        <section className="bg-onyx">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
            <Reveal className="mx-auto max-w-3xl text-center">
              <p className="eyebrow"><Icon name="faShieldHalved" /> Verified Resolution Process</p>
              <h2 className="section-title mt-5">Resolved means <span className="text-bright">proven resolved.</span></h2>
              <p className="mt-4 leading-relaxed text-muted">
                Submitted → Under Review → Verified → Assigned → In Progress → Work Completed →
                Awaiting Verification → Resolved. Rejected, Duplicate, On Hold and Reopened states keep
                the record honest at every branch.
              </p>
            </Reveal>
            <div className="mt-12 grid gap-4 md:grid-cols-3">
              {[
                ['faCamera', 'Evidence First', 'Citizen photos at submission and field-team before/after proof at completion.'],
                ['faEye', 'Human Verification', 'Authority officers inspect completion evidence before approving resolution.'],
                ['faScroll', 'Full Audit Trail', 'Every transition records who acted, when, and why — visible in status history.'],
              ].map(([icon, title, body], i) => (
                <Reveal key={title} delay={i * 0.08}>
                  <article className="h-full rounded-3xl border border-line bg-charcoal p-7 text-center transition hover:-translate-y-1.5 hover:border-crimson/60">
                    <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-3xl bg-crimson text-xl text-white shadow-crimson">
                      <Icon name={icon} />
                    </span>
                    <h3 className="mt-4 font-display font-bold text-white">{title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">{body}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Community impact + insights */}
        <section className="border-y border-line bg-charcoal">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
            <Reveal className="max-w-3xl">
              <p className="eyebrow"><Icon name="faUsers" /> Community Impact · Safety Insights</p>
              <h2 className="section-title mt-5">Karachi reporting, <span className="text-bright">Karachi improving.</span></h2>
              <p className="mt-4 leading-relaxed text-muted">
                {stats
                  ? `${stats.citizens} registered citizens and ${stats.fieldTeams} field teams are already part of the platform, with a ${stats.resolutionRate}% verified-resolution rate across recorded reports.`
                  : 'Live community impact figures load from platform records.'}
              </p>
            </Reveal>
            {statsData && (
              <div className="mt-10 grid gap-5 xl:grid-cols-2">
                <Reveal><ChartCard title="Reports by Category" subtitle="What Karachi reports most"><CategoryBar data={statsData.byCategory} /></ChartCard></Reveal>
                <Reveal delay={0.1}><ChartCard title="Monthly Trend" subtitle="Submitted vs verified resolved"><MonthlyArea data={statsData.monthly} /></ChartCard></Reveal>
              </div>
            )}
            <div className="mt-12">
              <Reveal className="mb-6 flex flex-wrap items-end justify-between gap-4">
                <h3 className="font-display text-2xl font-bold text-white">Latest Community Reports</h3>
                <Link href="/safety-reports" className="text-sm font-bold text-bright hover:text-white">All safety reports →</Link>
              </Reveal>
              <RecentReports limit={6} />
            </div>
            <Reveal className="mt-12 rounded-[28px] border border-crimson/40 bg-crimson/6 p-7 sm:p-9">
              <div className="flex flex-wrap items-center justify-between gap-6">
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

        {/* FAQ */}
        <section className="bg-onyx">
          <div className="mx-auto max-w-4xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
            <Reveal className="text-center">
              <p className="eyebrow"><Icon name="faCircleQuestion" /> FAQ</p>
              <h2 className="section-title mt-5">Questions, <span className="text-bright">answered clearly.</span></h2>
            </Reveal>
            <Reveal className="mt-10"><FaqList items={FAQS.slice(0, 6)} /></Reveal>
            <div className="mt-8 text-center">
              <Link href="/faq" className="btn-secondary">Read All FAQs <Icon name="faArrowRight" className="text-bright" /></Link>
            </div>
          </div>
        </section>

        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
