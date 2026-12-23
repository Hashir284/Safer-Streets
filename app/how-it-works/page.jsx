'use client';

import Link from 'next/link';
import { IMAGES } from '@/lib/constants';
import { Header, Footer } from '@/components/chrome';
import { Icon, Reveal } from '@/components/ui';
import { PageHero, Workflow, FaqList, FAQS, FinalCta } from '@/components/Public';

export default function HowItWorksPage() {
  const roles = [
    ['faUser', 'Citizens', 'Register free, report hazards with photo evidence and a map pin, track status history, save frequent locations and receive notifications. Only your reports are editable by you; your contact details stay private.'],
    ['faBuildingShield', 'Municipal Authority', 'Review incoming evidence, verify or reject with reasons, merge duplicates, set Critical–Low priority, assign field teams with target dates, and approve resolution only after inspecting completion proof.'],
    ['faScrewdriverWrench', 'Field Teams', 'See only your team assignments. Accept, start work, update progress, upload before/after photos, request reassignment or report inability — with reasons the authority can act on.'],
    ['faGaugeHigh', 'Super Admin', 'Provision authority and field accounts, approve roles, suspend accounts, manage categories and areas, configure AI and integrations, and review the complete audit trail.'],
  ];
  const statuses = ['Submitted', 'Under Review', 'Verified', 'Assigned', 'In Progress', 'Work Completed', 'Awaiting Verification', 'Resolved'];
  return (
    <>
      <Header />
      <main>
        <PageHero
          eyebrow="How It Works"
          title="From a citizen's photo"
          accent="to a verified repair."
          body="Five transparent steps, four accountable portals, one status history everyone can trust."
          image={IMAGES.road}
        />
        <section className="bg-onyx">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
            <Workflow />
            <Reveal className="mt-14 rounded-[28px] border border-line bg-charcoal p-7 sm:p-9">
              <h2 className="font-display text-2xl font-bold text-white">The full status lifecycle</h2>
              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                {statuses.map((s, i) => (
                  <span key={s} className="flex items-center gap-2.5">
                    <span className={`rounded-full border px-4 py-2 font-heading text-xs font-bold ${
                      s === 'Resolved' ? 'border-white bg-white text-onyx' : 'border-crimson/45 bg-crimson/10 text-bright'}`}>{s}</span>
                    {i < statuses.length - 1 && <Icon name="faArrowRight" className="text-xs text-muted" />}
                  </span>
                ))}
              </div>
              <p className="mt-5 text-sm leading-relaxed text-muted">
                Branch states keep the record honest: <b className="text-soft">Rejected</b> (with reason),{' '}
                <b className="text-soft">Duplicate</b> (linked to the original), <b className="text-soft">On Hold</b>, and{' '}
                <b className="text-soft">Reopened</b> when a fix fails or a citizen reports the hazard is still present.
                Every transition checks permissions, records the actor and timestamp, and notifies the right people.
              </p>
            </Reveal>
          </div>
        </section>
        <section className="border-y border-line bg-charcoal">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
            <Reveal className="max-w-3xl">
              <p className="eyebrow"><Icon name="faUsers" /> Four Portals</p>
              <h2 className="section-title mt-5">Everyone has a role. <span className="text-bright">Everyone is accountable.</span></h2>
            </Reveal>
            <div className="mt-12 grid gap-4 md:grid-cols-2">
              {roles.map(([icon, title, body], i) => (
                <Reveal key={title} delay={i * 0.07}>
                  <article className="flex h-full gap-5 rounded-3xl border border-line bg-onyx p-7 transition hover:-translate-y-1 hover:border-crimson/60">
                    <span className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-crimson p-3.5 text-lg text-white shadow-crimson">
                      <Icon name={icon} />
                    </span>
                    <span>
                      <h3 className="font-display text-lg font-bold text-white">{title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted">{body}</p>
                    </span>
                  </article>
                </Reveal>
              ))}
            </div>
            <Reveal className="mt-12 flex flex-wrap gap-3.5">
              <Link href="/register" className="btn-primary !px-8 !py-4"><Icon name="faTriangleExclamation" /> Report a Hazard</Link>
              <Link href="/safety-map" className="btn-secondary !px-8 !py-4"><Icon name="faMapLocationDot" className="text-bright" /> Explore Safety Map</Link>
            </Reveal>
          </div>
        </section>
        <section className="bg-onyx">
          <div className="mx-auto max-w-4xl px-4 py-20 sm:px-6 lg:px-8">
            <Reveal className="text-center">
              <p className="eyebrow"><Icon name="faCircleQuestion" /> Common Questions</p>
              <h2 className="section-title mt-5">Before you <span className="text-bright">report.</span></h2>
            </Reveal>
            <Reveal className="mt-10"><FaqList items={FAQS.slice(0, 5)} /></Reveal>
          </div>
        </section>
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
