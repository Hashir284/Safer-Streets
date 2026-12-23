'use client';

import Link from 'next/link';
import { IMAGES } from '@/lib/constants';
import { Header, Footer } from '@/components/chrome';
import { Icon, Reveal } from '@/components/ui';
import { PageHero, FaqList, FAQS, FinalCta } from '@/components/Public';

export default function FaqPage() {
  return (
    <>
      <Header />
      <main>
        <PageHero
          eyebrow="Frequently Asked Questions"
          title="Clear answers,"
          accent="no fine print."
          body="How reporting, verification, AI, maps, routes and privacy work on SafeRoute Karachi."
          image={IMAGES.bridge}
        />
        <section className="bg-onyx">
          <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
            <Reveal><FaqList items={FAQS} /></Reveal>
            <Reveal className="mt-10 rounded-[28px] border border-crimson/40 bg-crimson/6 p-7 text-center">
              <h2 className="font-display text-2xl font-bold text-white">Still have a question?</h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
                Message the SafeRoute team — authority onboarding, partnerships and feedback are all welcome.
              </p>
              <Link href="/contact" className="btn-primary mt-5 !px-8 !py-3.5"><Icon name="faEnvelope" /> Contact Us</Link>
            </Reveal>
          </div>
        </section>
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
