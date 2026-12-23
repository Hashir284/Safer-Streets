'use client';

import { IMAGES } from '@/lib/constants';
import { Header, Footer } from '@/components/chrome';
import { PageHero, SafetyReportsPage, StatsBand, useStats, FinalCta } from '@/components/Public';

export default function Page() {
  const statsData = useStats();
  return (
    <>
      <Header />
      <main>
        <PageHero
          eyebrow="Safety Reports"
          title="The public record"
          accent="of Karachi hazards."
          body="Browse community reports with evidence and full status history. Citizen contact details and internal notes stay private — transparency without exposure."
          image={IMAGES.traffic}
        />
        <StatsBand stats={statsData?.stats} />
        <section className="bg-onyx">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <SafetyReportsPage />
          </div>
        </section>
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
