'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Icon, Logo, useToast, apiFetch, StatusBadge } from './ui';
import { ROLE_HOME, ROLE_LABELS } from '@/lib/constants';

const NAV = [
  ['Home', '/'], ['About', '/about'], ['How It Works', '/how-it-works'],
  ['Safety Map', '/safety-map'], ['Features', '/features'],
  ['Safety Reports', '/safety-reports'], ['FAQ', '/faq'], ['Contact', '/contact'],
];

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [user, setUser] = useState(null);
  const searchRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    fetch('/api/auth/me').then((r) => r.json()).then((d) => setUser(d.user)).catch(() => {});
  }, [pathname]);

  useEffect(() => { setMenuOpen(false); setSearchOpen(false); }, [pathname]);

  useEffect(() => {
    if (!searchOpen) return;
    searchRef.current?.focus();
    const t = setTimeout(async () => {
      if (query.trim().length < 2) { setResults(null); return; }
      try {
        const data = await apiFetch(`/api/search?q=${encodeURIComponent(query)}`);
        setResults(data);
      } catch { setResults(null); }
    }, 300);
    return () => clearTimeout(t);
  }, [query, searchOpen]);

  const solid = scrolled || pathname !== '/';

  return (
    <header className={`fixed inset-x-0 top-0 z-[100] transition-all duration-500 ${
      solid ? 'border-b border-line bg-onyx/92 shadow-premium backdrop-blur-xl' : 'bg-transparent'}`}>
      <div className="mx-auto flex h-[76px] max-w-[1520px] items-center gap-3 px-4 sm:px-6 lg:px-8">
        <Logo />
        <nav className="ml-4 hidden items-center gap-4 whitespace-nowrap 2xl:gap-5 xl:flex" aria-label="Primary">
          {NAV.map(([label, href]) => (
            <Link key={href} href={href} className={`nav-link ${pathname === href ? 'active' : ''}`}>{label}</Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <button type="button" aria-label="Search reports, areas and categories" onClick={() => setSearchOpen((v) => !v)}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-charcoal/80 text-muted transition hover:border-crimson hover:text-white">
            <Icon name="faMagnifyingGlass" />
          </button>
          {user ? (
            <Link href={ROLE_HOME[user.role]} className="btn-secondary hidden whitespace-nowrap !px-5 !py-2.5 md:inline-flex">
              <Icon name="faGaugeHigh" className="text-bright" />
              {ROLE_LABELS[user.role]} Dashboard
            </Link>
          ) : (
            <Link href="/login" className="btn-secondary hidden whitespace-nowrap !px-5 !py-2.5 md:inline-flex">Login</Link>
          )}
          <Link href={user?.role === 'citizen' ? '/citizen/report-hazard' : '/register'} className="btn-primary hidden whitespace-nowrap !px-5 !py-2.5 sm:inline-flex">
            <Icon name="faTriangleExclamation" /> Report a Hazard
          </Link>
          <button type="button" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-charcoal/80 text-white xl:hidden">
            <Icon name={menuOpen ? 'faXmark' : 'faBars'} />
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-line bg-onyx/97 backdrop-blur-xl">
          <div className="mx-auto max-w-3xl px-4 py-5 sm:px-6">
            <label className="label" htmlFor="site-search">Search SafeRoute Karachi</label>
            <input id="site-search" ref={searchRef} value={query} onChange={(e) => setQuery(e.target.value)}
              placeholder="Try “pothole”, “Clifton” or SRK-2026-1001…" className="input !py-3.5 !text-base" />
            {results && (
              <div className="mt-4 space-y-2">
                {results.reports.length === 0 && results.areas.length === 0 && results.categories.length === 0 && (
                  <p className="rounded-2xl border border-line bg-charcoal px-4 py-3 text-sm text-muted">No matches for “{query}”. Try an area, category or report ID.</p>
                )}
                {results.reports.map((r) => (
                  <button key={r._id} type="button" onClick={() => router.push(`/safety-reports?q=${r.reportId}`)}
                    className="flex w-full items-center gap-3 rounded-2xl border border-line bg-charcoal px-4 py-3 text-left transition hover:border-crimson">
                    <Icon name="faTriangleExclamation" className="text-bright" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-white">{r.title}</span>
                      <span className="text-xs text-muted">{r.reportId} · {r.area}</span>
                    </span>
                    <StatusBadge status={r.status} />
                  </button>
                ))}
                {results.areas.map((a) => (
                  <button key={a._id} type="button" onClick={() => router.push(`/safety-map?area=${encodeURIComponent(a.name)}`)}
                    className="flex w-full items-center gap-3 rounded-2xl border border-line bg-charcoal px-4 py-3 text-left transition hover:border-crimson">
                    <Icon name="faLocationDot" className="text-bright" />
                    <span className="text-sm font-semibold text-white">{a.name}</span>
                    <span className="text-xs text-muted">View on safety map</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {menuOpen && (
        <div className="border-t border-line bg-onyx/97 backdrop-blur-xl xl:hidden">
          <nav className="mx-auto grid max-w-7xl gap-1 px-4 py-4 sm:grid-cols-2 sm:px-6" aria-label="Mobile">
            {NAV.map(([label, href]) => (
              <Link key={href} href={href}
                className={`rounded-2xl px-4 py-3 font-heading text-sm font-bold transition ${pathname === href ? 'bg-crimson text-white' : 'text-soft hover:bg-deep'}`}>
                {label}
              </Link>
            ))}
            <Link href={user ? ROLE_HOME[user.role] : '/login'} className="btn-secondary mt-2">{user ? 'My Dashboard' : 'Login'}</Link>
            <Link href={user?.role === 'citizen' ? '/citizen/report-hazard' : '/register'} className="btn-primary mt-2 sm:mt-2">
              <Icon name="faTriangleExclamation" /> Report a Hazard
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}

export function Footer() {
  const year = new Date().getFullYear();
  const cols = [
    ['Platform', [['About', '/about'], ['How It Works', '/how-it-works'], ['Features', '/features'], ['Safety Map', '/safety-map'], ['Safety Reports', '/safety-reports']]],
    ['Citizen Resources', [['Report a Hazard', '/register'], ['Create Account', '/register'], ['Sign In', '/login'], ['FAQ', '/faq'], ['Contact', '/contact']]],
    ['Safety Resources', [['Road Hazards Guide', '/features'], ['Safe Route Assistance', '/safety-map'], ['Verified Resolution', '/how-it-works'], ['Privacy Policy', '/privacy'], ['Terms & Conditions', '/terms']]],
  ];
  return (
    <footer className="relative overflow-hidden border-t border-line bg-[#0b0b0b]">
      <div className="h-1 bg-crimson" />
      <div className="grid-pattern pointer-events-none absolute inset-0 opacity-60" />
      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <Logo />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted">
              SafeRoute Karachi helps citizens report road and street hazards, enables authorities to
              coordinate verified repairs, and shows dangerous locations on a live safety map.
            </p>
            <p className="mt-4 font-display text-sm font-bold tracking-wide text-white">Report. Respond. Protect.</p>
            <div className="mt-6 space-y-2.5 text-sm text-muted">
              <a href="mailto:muhammadibsam63@gmail.com" className="flex items-center gap-3 transition hover:text-white">
                <Icon name="faEnvelope" className="text-bright" /> muhammadibsam63@gmail.com
              </a>
              <a href="https://wa.me/923228742404" target="_blank" rel="noreferrer" className="flex items-center gap-3 transition hover:text-white">
                <Icon name="faWhatsapp" className="text-bright" /> +92 322 8742404
              </a>
              <a href="https://instagram.com/muhammad_ibsam_09" target="_blank" rel="noreferrer" className="flex items-center gap-3 transition hover:text-white">
                <Icon name="faInstagram" className="text-bright" /> @muhammad_ibsam_09
              </a>
            </div>
          </div>
          {cols.map(([title, links]) => (
            <nav key={title} aria-label={title}>
              <h3 className="font-heading text-xs font-bold uppercase tracking-[0.2em] text-white">{title}</h3>
              <ul className="mt-5 space-y-3">
                {links.map(([label, href]) => (
                  <li key={label}>
                    <Link href={href} className="group inline-flex items-center gap-2 text-sm text-muted transition hover:text-white">
                      <span className="h-px w-3 bg-crimson transition-all group-hover:w-5" />{label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-line pt-8 text-center sm:flex-row sm:text-left">
          <p className="text-xs text-muted">© {year} SafeRoute Karachi. Safer Streets. Smarter Karachi.</p>
          <p className="font-display text-xs font-bold uppercase tracking-[0.25em] text-muted">
            Crafted by <span className="text-bright">MD. IBSAM</span>
          </p>
        </div>
      </div>
    </footer>
  );
}

export function Preloader() {
  const [visible, setVisible] = useState(true);
  const ref = useRef(null);
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t = setTimeout(async () => {
      if (!reduced && ref.current) {
        const gsap = (await import('gsap')).default;
        gsap.to(ref.current, { opacity: 0, y: -24, duration: 0.55, ease: 'power3.inOut', onComplete: () => setVisible(false) });
      } else setVisible(false);
    }, reduced ? 100 : 950);
    return () => clearTimeout(t);
  }, []);
  if (!visible) return null;
  return (
    <div ref={ref} className="fixed inset-0 z-[300] flex flex-col items-center justify-center bg-onyx" aria-hidden="true">
      <div className="flex h-20 w-20 items-center justify-center rounded-[26px] bg-crimson shadow-crimson">
        <Icon name="faShieldHalved" className="text-3xl text-white" />
      </div>
      <p className="mt-6 font-display text-xl font-bold text-white">SafeRoute <span className="text-bright">Karachi</span></p>
      <p className="mt-1 font-heading text-[11px] font-bold uppercase tracking-[0.3em] text-muted">Report · Respond · Protect</p>
      <div className="mt-8 h-1 w-44 overflow-hidden rounded-full bg-deep">
        <div className="h-full w-full origin-left animate-[preload_.9s_cubic-bezier(.22,1,.36,1)_forwards] bg-crimson" style={{ transform: 'scaleX(0)' }} />
      </div>
      <style>{`@keyframes preload { to { transform: scaleX(1); } }`}</style>
    </div>
  );
}

export function PwaManager() {
  const { toast } = useToast();
  const [installEvent, setInstallEvent] = useState(null);
  const [dismissed, setDismissed] = useState(false);
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
    const handler = (e) => { e.preventDefault(); setInstallEvent(e); };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);
  if (!installEvent || dismissed) return null;
  return (
    <div className="fixed bottom-5 left-5 z-[140] flex max-w-sm items-center gap-4 rounded-3xl border border-line bg-charcoal/97 p-4 shadow-premium backdrop-blur">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-crimson text-white">
        <Icon name="faShieldHalved" />
      </span>
      <div className="min-w-0">
        <p className="font-heading text-sm font-bold text-white">Install SafeRoute Karachi</p>
        <p className="text-xs text-muted">Report hazards faster from your home screen.</p>
      </div>
      <div className="flex shrink-0 flex-col gap-1.5">
        <button type="button" className="btn-primary !px-4 !py-2 !text-xs" onClick={async () => {
          installEvent.prompt();
          const choice = await installEvent.userChoice;
          toast(choice.outcome === 'accepted' ? 'SafeRoute Karachi is being installed.' : 'Install dismissed — you can install anytime from the browser menu.', choice.outcome === 'accepted' ? 'success' : 'warning');
          setInstallEvent(null);
        }}>Install</button>
        <button type="button" className="btn-ghost !px-3 !py-1 !text-xs" onClick={() => setDismissed(true)}>Later</button>
      </div>
    </div>
  );
}
