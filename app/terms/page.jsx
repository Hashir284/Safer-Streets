import Link from 'next/link';
import { Header, Footer } from '@/components/chrome';
import { Icon } from '@/components/ui';

export const metadata = { title: 'Terms & Conditions' };

const SECTIONS = [
  ['The service', 'SafeRoute Karachi lets citizens report road and street hazards, enables municipal authorities to verify and assign them, and lets field teams document resolution. It is a coordination platform, not an emergency service and not a guarantee that any road or route is safe.'],
  ['Accounts and roles', 'Public registration creates Citizen accounts only. Authority, Field Team and Admin accounts are provisioned or approved by administrators. You are responsible for your password and for activity under your account. Suspended accounts lose access immediately.'],
  ['Honest reporting', 'Report only hazards you have genuinely observed, at their real location, with evidence you have the right to share. False, duplicate-spam or abusive reports may be rejected and accounts suspended. Do not upload private documents or identifiable material unrelated to the hazard.'],
  ['Verification and resolution', 'A report is “Resolved” only after authority verification of completion evidence. Statuses such as Rejected, Duplicate, On Hold and Reopened may be applied with recorded reasons. Resolution timelines depend on responsible teams and are not guaranteed.'],
  ['Maps, routes and AI', 'Map data is © OpenStreetMap contributors; routing is provided by OSRM. Route assistance shows known reported hazards and never guarantees safety. AI suggestions are advisory; human officers make all workflow decisions.'],
  ['Acceptable use', 'Do not attempt to bypass role permissions, access other users’ private data, scrape at abusive rates, upload malicious files, or disrupt the platform. Security violations are audited and may result in suspension.'],
  ['Content licence', 'By submitting a report you allow SafeRoute Karachi to display the hazard details and evidence publicly and share them with authority and assigned field teams for resolution purposes.'],
  ['Liability', 'The platform is provided as-is. Community reports may be incomplete or outdated; always follow official road signs and exercise care. To the extent permitted by law, SafeRoute Karachi is not liable for decisions made solely from platform data.'],
  ['Changes and contact', 'These terms may be updated as the platform evolves; material changes will be announced in-app. Questions can be sent through the contact page, where messages are saved and reviewed by platform administrators.'],
];

export default function TermsPage() {
  return (
    <>
      <Header />
      <main className="relative overflow-hidden bg-onyx pb-24 pt-36">
        <div aria-hidden="true" className="grid-pattern-fine pointer-events-none absolute inset-0 opacity-50" />
        <div aria-hidden="true" className="crimson-glow pointer-events-none absolute inset-0 opacity-60" />
        <article className="relative mx-auto max-w-4xl px-4 sm:px-6">
          <p className="eyebrow"><Icon name="faScroll" /> Terms &amp; Conditions</p>
          <h1 className="display-title mt-6">Fair rules for <span className="text-bright">safer streets.</span></h1>
          <div aria-hidden="true" className="mt-7 h-[3px] w-24 rounded-full bg-gradient-to-r from-crimson to-bright" />
          <p className="lead mt-6 max-w-2xl">
            By using SafeRoute Karachi you agree to report honestly, respect other users&apos; privacy,
            and understand that verified resolution — not a promise — is our standard.
          </p>
          <div className="mt-12 space-y-4">
            {SECTIONS.map(([title, body], i) => (
              <section key={title} className="group relative overflow-hidden rounded-3xl border border-line bg-charcoal p-6 transition duration-500 hover:border-crimson/50 sm:p-7">
                <span aria-hidden="true" className="index-num absolute -right-1 -top-2 text-6xl">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h2 className="relative flex items-center gap-3 font-display text-lg font-bold text-white">
                  <span aria-hidden="true" className="h-px w-6 bg-crimson" />{title}
                </h2>
                <p className="relative mt-2.5 max-w-3xl text-sm leading-relaxed text-muted">{body}</p>
              </section>
            ))}
          </div>
          <div className="card-accent mt-10 flex flex-wrap items-center justify-between gap-5 p-6 sm:p-7">
            <div>
              <h2 className="font-display font-bold text-white">Questions about these terms?</h2>
              <p className="mt-1 text-sm text-muted">Send a message and platform administrators will review it.</p>
            </div>
            <Link href="/contact" className="btn-primary">
              <Icon name="faEnvelope" /> Contact the team
            </Link>
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}
