'use client';

import Link from 'next/link';
import { IMAGES } from '@/lib/constants';
import { Header, Footer } from '@/components/chrome';
import { Icon, Reveal } from '@/components/ui';
import { PageHero, CategoryGrid, FinalCta } from '@/components/Public';

const FEATURES = [
  ['faCamera', 'Multi-Step Reporting', 'Category, GPS/map pin, photo evidence, duplicate warning, AI suggestion and review — with a unique SRK ID on submission.'],
  ['faMapLocationDot', 'Interactive Safety Map', 'Leaflet + OpenStreetMap with clustering, severity pins, risk zones, filters and verified-resolved markers.'],
  ['faRoute', 'Safe Route Assistance', 'OSRM route alternatives compared by known hazards within 600 m — with honest “never guaranteed safe” warnings.'],
  ['faRobot', 'AI Hazard Intelligence', 'OpenRouter classification, severity recommendation and description help. Labelled basic mode when no key is configured.'],
  ['faBuildingShield', 'Authority Workflow', 'Verify, reject with reason, merge duplicates, prioritise, assign teams, set target dates, approve proven resolutions.'],
  ['faScrewdriverWrench', 'Field Operations', 'Accept/start/progress/complete with before-after evidence, reassignment requests and inability reporting.'],
  ['faBell', 'Real Notifications', 'In-app alerts with unread badges on every status and assignment change. Email/push only when configured.'],
  ['faChartLine', 'Analytics & Exports', 'Category, area, status, severity, response/resolution time, team workload, monthly trends, CSV and print.'],
  ['faShieldHalved', 'Security & RBAC', 'Hashed passwords, httpOnly sessions, server-side role checks, ownership rules, rate limiting and audit logs.'],
  ['faDatabase', 'MongoDB Persistence', 'Mongoose models for users, reports, evidence, assignments, history, notifications, areas and settings.'],
  ['faGaugeHigh', 'Four Premium Portals', 'Citizen, Authority, Field Team and Super Admin dashboards in one Onyx + Crimson design system.'],
  ['faBookmark', 'Installable PWA', 'Manifest, service worker, offline fallback and install prompt — private data is never cached.'],
];

export default function FeaturesPage() {
  return (
    <>
      <Header />
      <main>
        <PageHero
          eyebrow="Platform Features"
          title="Everything a safer Karachi"
          accent="needs to coordinate."
          body="Reporting, mapping, AI assistance, authority verification, field operations, analytics and notifications — one production-oriented platform."
          image={IMAGES.lights}
        />
        <section className="bg-onyx">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {FEATURES.map(([icon, title, body], i) => (
                <Reveal key={title} delay={(i % 3) * 0.07}>
                  <article className="group h-full rounded-3xl border border-line bg-charcoal p-7 transition hover:-translate-y-1.5 hover:border-crimson/60">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-crimson/12 text-lg text-bright transition group-hover:bg-crimson group-hover:text-white">
                      <Icon name={icon} />
                    </span>
                    <h2 className="mt-4 font-display text-lg font-bold text-white">{title}</h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">{body}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
        <section className="border-y border-line bg-charcoal">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
            <Reveal className="max-w-3xl">
              <p className="eyebrow"><Icon name="faTriangleExclamation" /> Hazard Categories</p>
              <h2 className="section-title mt-5">Fourteen reportable <span className="text-bright">street dangers.</span></h2>
            </Reveal>
            <div className="mt-12"><CategoryGrid /></div>
            <Reveal className="mt-12 text-center">
              <Link href="/register" className="btn-primary !px-8 !py-4"><Icon name="faTriangleExclamation" /> Report a Hazard</Link>
            </Reveal>
          </div>
        </section>
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
