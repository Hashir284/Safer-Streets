'use client';

import { IMAGES } from '@/lib/constants';
import { Header, Footer } from '@/components/chrome';
import { Icon, Reveal } from '@/components/ui';
import { PageHero, ContactForm, FinalCta } from '@/components/Public';

export default function ContactPage() {
  return (
    <>
      <Header />
      <main>
        <PageHero
          eyebrow="Contact"
          title="Talk to the"
          accent="SafeRoute team."
          body="Municipal onboarding, field-team partnerships, press and product feedback — every message is saved and reviewed by administrators."
          image={IMAGES.cityNight}
        />
        <section className="bg-onyx">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1.4fr] lg:px-8">
            <Reveal>
              <div className="space-y-4">
                {[
                  ['faEnvelope', 'Email', 'muhammadibsam63@gmail.com', 'mailto:muhammadibsam63@gmail.com'],
                  ['faWhatsapp', 'WhatsApp', '+92 322 8742404', 'https://wa.me/923228742404'],
                  ['faInstagram', 'Instagram', '@muhammad_ibsam_09', 'https://instagram.com/muhammad_ibsam_09'],
                ].map(([icon, label, value, href]) => (
                  <a key={label} href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer"
                    className="flex items-center gap-4 rounded-3xl border border-line bg-charcoal p-5 transition hover:-translate-y-1 hover:border-crimson/60">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-crimson/12 text-lg text-bright">
                      <Icon name={icon} />
                    </span>
                    <span>
                      <span className="block font-heading text-[11px] font-bold uppercase tracking-wider text-muted">{label}</span>
                      <span className="block font-semibold text-white">{value}</span>
                    </span>
                  </a>
                ))}
                <div className="rounded-3xl border border-crimson/40 bg-crimson/6 p-6">
                  <h2 className="flex items-center gap-2.5 font-display font-bold text-white">
                    <Icon name="faTriangleExclamation" className="text-bright" /> Reporting an emergency?
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    SafeRoute is a hazard-reporting platform, not an emergency service. For life-threatening
                    emergencies, contact local emergency services first, then report the hazard here so it
                    can be permanently fixed.
                  </p>
                </div>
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
