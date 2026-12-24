import Link from 'next/link';
import { Header, Footer } from '@/components/chrome';
import { Icon } from '@/components/ui';

export const metadata = { title: 'Privacy Policy' };

const SECTIONS = [
  ['What we collect', 'Account details (name, email, optional phone, home area), hazard reports you submit (title, category, description, pinned location, street, landmark and evidence photos), saved locations, and workflow activity needed to operate the platform.'],
  ['What is public', 'Hazard reports, their evidence, area/street location, category, severity and status history are visible on the public safety map and reports pages so communities can avoid danger. Your email, phone and internal authority notes are never public.'],
  ['Who sees operational data', 'Municipal authority officers see reports for verification and assignment. Field teams see only assignments given to their own team. Super administrators govern accounts and audit logs. Server-side role checks enforce these boundaries on every API.'],
  ['AI processing', 'When OpenRouter AI is configured, the report text (and evidence image URL, if you request analysis) is sent to the configured model to suggest category and severity. Without a configured key, only a local basic keyword suggestion runs. AI never decides outcomes.'],
  ['Maps and routing', 'Map tiles come from OpenStreetMap; route assistance uses the OSRM public router with the start/destination coordinates you choose. We do not sell location data or track you in the background. GPS is used only when you tap “My Location”.'],
  ['Cookies and sessions', 'A single httpOnly session cookie keeps you signed in. The PWA service worker caches only public static assets and an offline page — never authentication or private API responses.'],
  ['Data retention and control', 'Reports and status history are retained as the public safety record. You may request account correction or deletion through the contact page; administrators action verified requests and record them in the audit log.'],
  ['Security', 'Passwords are hashed with bcrypt, sessions use signed httpOnly cookies, inputs are validated and sanitised, sensitive endpoints are rate-limited, and administrative actions are audited.'],
  ['Contact', 'Privacy questions can be sent through the contact page, where messages are saved and reviewed by platform administrators.'],
];

export default function PrivacyPage() {
  return (
    <>
      <Header />
      <main className="relative overflow-hidden bg-onyx pb-24 pt-36">
        <div aria-hidden="true" className="grid-pattern-fine pointer-events-none absolute inset-0 opacity-50" />
        <div aria-hidden="true" className="crimson-glow pointer-events-none absolute inset-0 opacity-60" />
        <article className="relative mx-auto max-w-4xl px-4 sm:px-6">
          <p className="eyebrow"><Icon name="faLock" /> Privacy Policy</p>
          <h1 className="display-title mt-6">Your data, <span className="text-bright">protected by design.</span></h1>
          <div aria-hidden="true" className="mt-7 h-[3px] w-24 rounded-full bg-gradient-to-r from-crimson to-bright" />
          <p className="lead mt-6 max-w-2xl">
            SafeRoute Karachi is built on a simple rule: hazard information is public so streets get safer;
            personal information is private so citizens stay safe.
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
              <h2 className="font-display font-bold text-white">Questions about your data?</h2>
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
