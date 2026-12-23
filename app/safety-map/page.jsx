'use client';

import { IMAGES } from '@/lib/constants';
import { Header, Footer } from '@/components/chrome';
import { PageHero, SafetyMapPage, FinalCta } from '@/components/Public';

export default function Page() {
  return (
    <>
      <Header />
      <main>
        <PageHero
          eyebrow="Karachi Safety Map"
          title="See the hazards."
          accent="Choose your route wisely."
          body="Live community-reported hazards on OpenStreetMap — clustered, filterable and labelled by verification status — plus OSRM route assistance with known hazards along each path."
          image={IMAGES.downtown}
        />
        <section className="bg-onyx">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <SafetyMapPage />
          </div>
        </section>
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
