'use client';

import Link from 'next/link';
import { IMAGES } from '@/lib/constants';
import { Header, Footer } from '@/components/chrome';
import { Icon, Reveal } from '@/components/ui';
import { PageHero, ContactForm, FinalCta } from '@/components/Public';

const CHANNELS = [
  ['faBuildingShield', 'Municipal Authority Onboarding',
    'Bring your department onto SafeRoute Karachi for verification, assignment and verified-resolution workflows.',
    '/how-it-works', 'See how it works'],
  ['faScrewdriverWrench', 'Field-Team Partnerships',
    'Coordinate repair teams with clear tasks, target dates and before/after completion proof.',
    '/features', 'Explore features'],
  ['faClipboardList', 'Report Feedback',
    'Questions about a specific hazard report? Open the public record to see evidence and full status history.',
    '/safety-reports', 'Browse safety reports'],
  ['faCircleQuestion', 'General Questions',
    'How reporting, AI suggestions and route assistance work — answered clearly, with no fine print.',
    '/faq', 'Read the FAQ'],
];

export default function ContactPage() {
  return (
    <>
      <Header />
      <main>
        <PageHero
          eyebrow="Contact"
          title="Talk to the"
          accent="SafeRoute team."
          body="Municipal onboarding, field-team partnerships, press and product feedback — every message sent through this page is saved and reviewed by administrators."
          image={IMAGES.cityNight}
        />
        <section className="relative overflow-hidden bg-onyx" aria-label="Contact SafeRoute Karachi">
          <div aria-hidden="true" className="crimson-glow-left pointer-events-none absolute inset-0" />
          <div className="relative mx-auto grid max-w-shell gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1.35fr] lg:gap-14 lg:px-10 lg:py-24">
            <Reveal>
              <div className="space-y-4">
                <p className="eyebrow-plain">Choose your route</p>
                {CHANNELS.map(([icon, title, body, href, cta], i) => (
                  <Reveal key={title} delay={i * 0.06}>
                    <Link href={href}
                      className="group flex items-start gap-4 rounded-3xl border border-line bg-charcoal p-5 transition-all duration-500 ease-cinematic hover:-translate-y-1 hover:border-crimson/60">
                      <span className="icon-tile"><Icon name={icon} /></span>
                      <span className="min-w-0">
                        <span className="block font-display font-bold text-white">{title}</span>
                        <span className="mt-1 block text-sm leading-relaxed text-muted">{body}</span>
                        <span className="mt-2.5 inline-flex items-center gap-2 font-heading text-xs font-bold text-bright">
                          {cta}
                          <Icon name="faArrowRight" className="text-[10px] transition-transform duration-300 group-hover:translate-x-1.5" />
                        </span>
                      </span>
                    </Link>
                  </Reveal>
                ))}
                <div className="card-accent relative overflow-hidden p-6">
                  <div aria-hidden="true" className="diagonal-stripes pointer-events-none absolute inset-y-0 right-0 w-28 opacity-40" />
                  <h2 className="relative flex items-center gap-2.5 font-display font-bold text-white">
                    <Icon name="faTriangleExclamation" className="text-bright" /> Reporting an emergency?
                  </h2>
                  <p className="relative mt-2 text-sm leading-relaxed text-muted">
                    SafeRoute is a hazard-reporting platform, not an emergency service. For life-threatening
                    emergencies, contact local emergency services first, then report the hazard here so it
                    can be permanently fixed.
                  </p>
                  <Link href="/register" className="btn-primary btn-sm relative mt-5">
                    <Icon name="faTriangleExclamation" /> Report a Hazard
                  </Link>
                </div>
                <p className="flex items-start gap-2.5 px-1 text-xs leading-relaxed text-muted">
                  <Icon name="faLock" className="mt-0.5 shrink-0 text-bright" />
                  Messages are reviewed by platform administrators. Your contact details are never
                  shown publicly — see the <Link href="/privacy" className="font-semibold text-soft underline decoration-crimson underline-offset-4 transition hover:text-bright">Privacy Policy</Link>.
                </p>
              </div>
            </Reveal>
            <Reveal delay={0.1}><ContactForm /></Reveal>
          </div>
        </section>
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
