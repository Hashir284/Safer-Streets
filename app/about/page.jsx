'use client';

import Image from 'next/image';
import Link from 'next/link';
import { IMAGES } from '@/lib/constants';
import { Header, Footer } from '@/components/chrome';
import { Icon, Reveal } from '@/components/ui';
import { PageHero, StatsBand, useStats, Workflow, FinalCta } from '@/components/Public';

export default function AboutPage() {
  const statsData = useStats();
  return (
    <>
      <Header />
      <main>
        <PageHero
          eyebrow="About SafeRoute Karachi"
          title="Built for the streets"
          accent="Karachi actually travels."
          body="SafeRoute Karachi turns scattered complaints into a tracked safety pipeline: citizens report with evidence, authorities verify and assign, field teams prove the fix, and everyone can see the result."
          image={IMAGES.skyline}
        />
        <StatsBand stats={statsData?.stats} />
        <section className="bg-onyx">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8">
            <Reveal>
              <p className="eyebrow"><Icon name="faShieldHalved" /> Our Mission</p>
              <h2 className="section-title mt-5">No hazard should wait for <span className="text-bright">an accident</span> to be noticed.</h2>
              <p className="mt-4 leading-relaxed text-muted">
                Karachi&apos;s riders, pedestrians and school children meet potholes, dark streets, broken signals
                and flooded roads every day. The people who see these dangers first are citizens — SafeRoute gives
                them a direct, structured channel to the teams who can fix them, and gives those teams the
                evidence, priority and accountability to act.
              </p>
              <div className="mt-7 grid gap-4 sm:grid-cols-2">
                {[
                  ['faEye', 'Transparency', 'Every report has a public status history. Resolved means verified.'],
                  ['faUsers', 'Community First', 'Citizen reports drive priorities — not guesswork.'],
                  ['faShieldHalved', 'Honest Data', 'No invented traffic, sensors, partnerships or statistics. Ever.'],
                  ['faRobot', 'Responsible AI', 'AI suggests; humans verify, assign and approve.'],
                ].map(([icon, title, body]) => (
                  <article key={title} className="rounded-3xl border border-line bg-charcoal p-5 transition hover:-translate-y-1 hover:border-crimson/60">
                    <Icon name={icon} className="text-lg text-bright" />
                    <h3 className="mt-2.5 font-display font-bold text-white">{title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{body}</p>
                  </article>
                ))}
              </div>
            </Reveal>
            <Reveal delay={0.12}>
              <div className="relative overflow-hidden rounded-[28px] border border-line shadow-premium">
                <Image src={IMAGES.street} alt="Karachi street scene" width={1200} height={1000}
                  className="aspect-[6/5] w-full object-cover" sizes="(max-width:1024px) 100vw, 50vw" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                <p className="absolute bottom-6 left-6 right-6 font-display text-xl font-bold text-white">
                  “Report. Respond. Protect.”<span className="mt-1 block text-sm font-semibold text-soft/80">Safer Streets. Smarter Karachi.</span>
                </p>
              </div>
            </Reveal>
          </div>
        </section>
        <section className="border-y border-line bg-charcoal">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
            <Reveal className="mx-auto max-w-3xl text-center">
              <p className="eyebrow"><Icon name="faListCheck" /> The Workflow</p>
              <h2 className="section-title mt-5">Accountability at <span className="text-bright">every step.</span></h2>
            </Reveal>
            <div className="mt-12"><Workflow dark /></div>
            <Reveal className="mt-12 text-center">
              <Link href="/register" className="btn-primary !px-8 !py-4">Join as a Citizen <Icon name="faArrowRight" /></Link>
            </Reveal>
          </div>
        </section>
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
