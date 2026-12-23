import { Header, Footer } from '@/components/chrome';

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
  ['Contact', 'Privacy questions: muhammadibsam63@gmail.com or the contact page.'],
];

export default function PrivacyPage() {
  return (
    <>
      <Header />
      <main className="bg-onyx pb-20 pt-36">
        <article className="mx-auto max-w-3xl px-4 sm:px-6">
          <p className="eyebrow">Privacy Policy</p>
          <h1 className="mt-5 font-display text-4xl font-bold text-white sm:text-5xl">Your data, <span className="text-bright">protected by design.</span></h1>
          <p className="mt-4 leading-relaxed text-muted">
            SafeRoute Karachi is built on a simple rule: hazard information is public so streets get safer;
            personal information is private so citizens stay safe.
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
