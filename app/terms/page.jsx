import { Header, Footer } from '@/components/chrome';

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
  ['Changes and contact', 'These terms may be updated as the platform evolves; material changes will be announced in-app. Questions: muhammadibsam63@gmail.com or the contact page.'],
];

export default function TermsPage() {
  return (
    <>
      <Header />
      <main className="bg-onyx pb-20 pt-36">
        <article className="mx-auto max-w-3xl px-4 sm:px-6">
          <p className="eyebrow">Terms &amp; Conditions</p>
          <h1 className="mt-5 font-display text-4xl font-bold text-white sm:text-5xl">Fair rules for <span className="text-bright">safer streets.</span></h1>
          <p className="mt-4 leading-relaxed text-muted">
            By using SafeRoute Karachi you agree to report honestly, respect other users&apos; privacy,
            and understand that verified resolution — not a promise — is our standard.
          </p>
          <div className="mt-10 space-y-8">
            {SECTIONS.map(([title, body]) => (
              <section key={title} className="rounded-3xl border border-line bg-charcoal p-6 sm:p-7">
                <h2 className="font-display text-lg font-bold text-white">{title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
              </section>
            ))}
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}
