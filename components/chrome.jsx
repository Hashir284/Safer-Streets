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
  const headerRef = useRef(null);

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

  /* Escape closes the search / mobile panels */
  useEffect(() => {
    if (!searchOpen && !menuOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') { setSearchOpen(false); setMenuOpen(false); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [searchOpen, menuOpen]);

  /* one-time GSAP entrance: bar drops in, links stagger up */
  useEffect(() => {
    let ctx;
    let cancelled = false;
    (async () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const gsap = (await import('gsap')).default;
      if (cancelled || !headerRef.current) return;
      ctx = gsap.context(() => {
        gsap.fromTo(headerRef.current,
          { y: -84, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out', delay: 0.15, clearProps: 'transform,opacity' });
        gsap.fromTo('.chrome-nav-item',
          { opacity: 0, y: -12 },
          { opacity: 1, y: 0, duration: 0.6, stagger: 0.045, ease: 'power3.out', delay: 0.45, clearProps: 'transform,opacity' });
      }, headerRef);
    })();
    return () => { cancelled = true; ctx?.revert(); };
  }, []);

  /* transparent only over the homepage hero, before scrolling */
  const solid = scrolled || pathname !== '/' || searchOpen || menuOpen;

  return (
    <header ref={headerRef} className={`fixed inset-x-0 top-0 z-[100] transition-all duration-500 ease-cinematic ${
      solid
        ? 'border-b border-line bg-onyx/[.92] shadow-premium backdrop-blur-xl'
        : 'border-b border-transparent bg-gradient-to-b from-black/55 to-transparent'}`}>
      {/* crimson hairline that appears once the bar turns solid */}
      <div aria-hidden="true" className={`absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-crimson to-transparent transition-opacity duration-500 ${solid ? 'opacity-100' : 'opacity-0'}`} />
      <div className="mx-auto flex h-[76px] max-w-[1520px] items-center gap-3 px-4 sm:px-6 lg:px-8">
        <Logo />
        <nav className="ml-4 hidden items-center gap-4 whitespace-nowrap xl:flex 2xl:gap-5" aria-label="Primary">
          {NAV.map(([label, href]) => (
            <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined}
              className={`chrome-nav-item nav-link ${pathname === href ? 'active' : ''}`}>{label}</Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <button type="button" aria-label="Search reports, areas and categories"
            aria-expanded={searchOpen} aria-controls="site-search-panel"
            onClick={() => { setSearchOpen((v) => !v); setMenuOpen(false); }}
            className={`btn-icon ${searchOpen ? '!border-crimson !bg-crimson !text-white' : 'bg-charcoal/80'}`}>
            <Icon name={searchOpen ? 'faXmark' : 'faMagnifyingGlass'} />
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
            aria-controls="mobile-menu-panel"
            onClick={() => { setMenuOpen((v) => !v); setSearchOpen(false); }}
            className="btn-icon bg-charcoal/80 !text-white xl:hidden">
            <Icon name={menuOpen ? 'faXmark' : 'faBars'} />
          </button>
        </div>
      </div>

      {searchOpen && (
        <div id="site-search-panel" className="panel-in border-t border-line bg-onyx/[.97] backdrop-blur-xl">
          <div className="mx-auto max-w-3xl px-4 py-5 sm:px-6">
            <label className="label" htmlFor="site-search">Search SafeRoute Karachi</label>
            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true">
                <Icon name="faMagnifyingGlass" />
              </span>
              <input id="site-search" ref={searchRef} value={query} onChange={(e) => setQuery(e.target.value)}
                placeholder="Try “pothole”, “Clifton” or SRK-2026-1001…" className="input !py-3.5 !pl-11 !text-base"
                autoComplete="off" />
            </div>
            {results && (
              <div className="mt-4 space-y-2">
                {results.reports.length === 0 && results.areas.length === 0 && results.categories.length === 0 && (
                  <p className="rounded-2xl border border-line bg-charcoal px-4 py-3 text-sm text-muted">No matches for “{query}”. Try an area, category or report ID.</p>
                )}
                {results.reports.map((r) => (
                  <button key={r._id} type="button" onClick={() => router.push(`/safety-reports?q=${r.reportId}`)}
                    className="flex w-full items-center gap-3 rounded-2xl border border-line bg-charcoal px-4 py-3 text-left transition duration-300 hover:border-crimson hover:bg-deep">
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
                    className="flex w-full items-center gap-3 rounded-2xl border border-line bg-charcoal px-4 py-3 text-left transition duration-300 hover:border-crimson hover:bg-deep">
                    <Icon name="faLocationDot" className="text-bright" />
                    <span className="text-sm font-semibold text-white">{a.name}</span>
                    <span className="text-xs text-muted">View on safety map</span>
                  </button>
                ))}
                {results.categories.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {results.categories.map((c) => (
                      <button key={c.slug || c.name} type="button"
                        onClick={() => router.push(`/safety-reports?category=${c.slug || ''}`)}
                        className="chip">
                        <Icon name="faLayerGroup" className="text-bright" /> {c.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {menuOpen && (
        <div id="mobile-menu-panel" className="panel-in border-t border-line bg-onyx/[.97] backdrop-blur-xl xl:hidden">
          <nav className="mx-auto grid max-w-7xl gap-1 px-4 py-4 sm:grid-cols-2 sm:px-6" aria-label="Mobile">
            {NAV.map(([label, href], i) => (
              <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined}
                className={`flex items-center gap-3 rounded-2xl px-4 py-3 font-heading text-sm font-bold transition duration-300 ${pathname === href ? 'bg-crimson text-white shadow-crimson' : 'text-soft hover:bg-deep'}`}>
                <span className={`font-display text-[11px] font-bold ${pathname === href ? 'text-white/70' : 'text-bright'}`}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                {label}
              </Link>
            ))}
            <Link href={user ? ROLE_HOME[user.role] : '/login'} className="btn-secondary mt-2">{user ? 'My Dashboard' : 'Login'}</Link>
            <Link href={user?.role === 'citizen' ? '/citizen/report-hazard' : '/register'} className="btn-primary mt-2">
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
  const footerRef = useRef(null);
  useEffect(() => {
    let ctx; let cancelled = false;
    (async () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const gsap = (await import('gsap')).default;
      const { ScrollTrigger } = await import('gsap/ScrollTrigger');
      if (cancelled || !footerRef.current) return;
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        gsap.fromTo('[data-footer-in]', { opacity: 0, y: 34 }, {
          opacity: 1, y: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out', clearProps: 'transform,opacity',
          scrollTrigger: { trigger: footerRef.current, start: 'top 82%', once: true },
        });
        gsap.fromTo('[data-footer-word]', { yPercent: 42, opacity: 0 }, {
          yPercent: 0, opacity: 1, duration: 1.3, ease: 'power3.out',
          scrollTrigger: { trigger: footerRef.current, start: 'top 70%', once: true },
        });
      }, footerRef);
    })();
    return () => { cancelled = true; ctx?.revert(); };
  }, []);
  const cols = [
    ['Platform', [['About', '/about'], ['How It Works', '/how-it-works'], ['Features', '/features'], ['Safety Map', '/safety-map'], ['Safety Reports', '/safety-reports']]],
    ['Citizen Resources', [['Report a Hazard', '/register'], ['Create Account', '/register'], ['Sign In', '/login'], ['FAQ', '/faq'], ['Contact', '/contact']]],
    ['Safety Resources', [['Road Hazards Guide', '/features'], ['Safe Route Assistance', '/safety-map'], ['Verified Resolution', '/how-it-works'], ['Privacy Policy', '/privacy'], ['Terms & Conditions', '/terms']]],
  ];
  return (
    <footer ref={footerRef} className="noise relative overflow-hidden border-t border-line bg-onyx">
      {/* crimson divider */}
      <div aria-hidden="true" className="h-[3px] bg-gradient-to-r from-transparent via-crimson to-transparent" />
      <div aria-hidden="true" className="grid-pattern pointer-events-none absolute inset-0 opacity-50" />
      <div aria-hidden="true" className="crimson-glow pointer-events-none absolute inset-0 opacity-60" />
      <div className="relative mx-auto max-w-shell px-4 pt-14 sm:px-6 lg:px-10 lg:pt-20">
        {/* pro-max CTA band */}
        <div data-footer-in className="footer-cta relative mb-16 overflow-hidden rounded-[36px] px-6 py-12 sm:px-10 lg:mb-20 lg:px-16 lg:py-16">
          <div aria-hidden="true" className="crimson-glow pointer-events-none absolute inset-0" />
          <div aria-hidden="true" className="grid-pattern-fine pointer-events-none absolute inset-0 opacity-50" />
          <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-transparent via-crimson to-transparent" />
          <div className="relative grid items-center gap-8 lg:grid-cols-[1.6fr_1fr]">
            <div>
              <p className="eyebrow-plain"><Icon name="faShieldHalved" /> SafeRoute Karachi</p>
              <h2 className="mt-5 font-display text-4xl font-bold leading-[1.03] tracking-tight text-white sm:text-6xl">
                See a hazard?<br /><span className="text-bright">Report it. Track it. Fix it.</span>
              </h2>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#d4d4d8] sm:text-lg">
                One photo and a map pin start a verified workflow — citizen report, authority
                verification, field repair and proof before anything is marked resolved.
              </p>
            </div>
            <div className="flex flex-col gap-3 lg:items-end">
              <Link href="/register" className="btn-primary btn-lg w-full justify-center lg:w-auto">
                <Icon name="faTriangleExclamation" /> Report a Hazard
              </Link>
              <Link href="/safety-map" className="btn-outline btn-lg w-full justify-center lg:w-auto">
                <Icon name="faMapLocationDot" className="text-bright" /> Explore Safety Map
              </Link>
              <div className="flex flex-wrap gap-2 lg:justify-end" aria-label="Platform capabilities">
                {[['faMapLocationDot', 'Live Safety Map'], ['faRobot', 'AI Hazard Intelligence'], ['faCircleCheck', 'Verified Resolution']].map(([icon, label]) => (
                  <span key={label} className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/55 px-4 py-2 font-heading text-xs font-extrabold uppercase tracking-wider text-white">
                    <Icon name={icon} className="text-bright" />{label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div data-footer-in className="grid gap-14 md:grid-cols-2 lg:grid-cols-[1.65fr_repeat(3,1fr)] lg:gap-12">
          <div>
            <Logo />
            <p className="mt-6 max-w-md text-base leading-relaxed text-[#d4d4d8]">
              SafeRoute Karachi helps citizens report road and street hazards, enables authorities to
              coordinate verified repairs, and shows dangerous locations on a live safety map.
            </p>
            <p className="mt-6 font-display text-2xl font-bold tracking-tight text-white">
              Report. <span className="text-bright">Respond.</span> Protect.
            </p>
            <div className="mt-7 flex flex-wrap gap-2.5">
              <Link href="/register" className="btn-primary !px-6 !py-3">
                <Icon name="faTriangleExclamation" /> Report a Hazard
              </Link>
              <Link href="/safety-map" className="btn-outline !px-6 !py-3">
                <Icon name="faMapLocationDot" className="text-bright" /> Safety Map
              </Link>
            </div>
            <p className="mt-7 flex max-w-md items-start gap-2.5 text-sm leading-relaxed text-[#c9c9cf]">
              <Icon name="faShieldHalved" className="mt-0.5 shrink-0 text-bright" />
              Hazard information is public so streets get safer. Personal information stays private —
              public views never expose citizen contact details.
            </p>
          </div>
          {cols.map(([title, links]) => (
            <nav key={title} aria-label={title}>
              <h3 className="flex items-center gap-3 font-heading text-sm font-extrabold uppercase tracking-[0.2em] text-white">
                <span aria-hidden="true" className="h-[3px] w-8 rounded-full bg-gradient-to-r from-crimson to-bright" />{title}
              </h3>
              <ul className="mt-6 space-y-2.5">
                {links.map(([label, href]) => (
                  <li key={label}>
                    <Link href={href} className="footer-link">
                      <span aria-hidden="true" className="footer-dash" />{label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>


        <div data-footer-in className="mt-14">
            {/* creator contact — owner-ordered details only */}
            <div className="footer-contact relative overflow-hidden rounded-[30px] p-6 sm:p-8">
              <p className="flex items-center gap-2 font-heading text-xs font-extrabold uppercase tracking-[0.24em] text-bright">
                <Icon name="faBolt" /> Get in touch
              </p>
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <a href="https://wa.me/923193879205" target="_blank" rel="noopener noreferrer"
                  className="footer-contact-row group flex items-center gap-4 rounded-2xl px-4 py-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-crimson">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-bright to-crimson text-2xl text-white shadow-crimson transition group-hover:-rotate-6 group-hover:scale-110">
                    <Icon name="faWhatsapp" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-heading text-[11px] font-extrabold uppercase tracking-[0.18em] text-bright">WhatsApp</span>
                    <span className="mt-0.5 block truncate font-display text-xl font-bold tracking-tight text-white">03193879205</span>
                  </span>
                  <Icon name="faArrowUpRightFromSquare" className="ml-auto shrink-0 text-[10px] text-muted transition group-hover:text-bright" />
                </a>
                <a href="mailto:hashirdev68@gmail.com"
                  className="footer-contact-row group flex items-center gap-4 rounded-2xl px-4 py-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-crimson">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-bright to-crimson text-xl text-white shadow-crimson transition group-hover:-rotate-6 group-hover:scale-110">
                    <Icon name="faEnvelope" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-heading text-[11px] font-extrabold uppercase tracking-[0.18em] text-bright">Email</span>
                    <span className="mt-0.5 block truncate font-display text-lg font-bold tracking-tight text-white sm:text-xl">hashirdev68@gmail.com</span>
                  </span>
                  <Icon name="faArrowUpRightFromSquare" className="ml-auto shrink-0 text-[10px] text-muted transition group-hover:text-bright" />
                </a>
              </div>
              <p className="flex items-center justify-center rounded-2xl border border-crimson/45 bg-gradient-to-r from-crimson/25 via-crimson/10 to-transparent px-5 py-4 text-center font-display text-xl font-bold tracking-tight text-white">
                This web created by&nbsp;<span className="text-bright">Md. Hashir</span>
              </p>
            </div>
        </div>

        <div className="mt-16 flex flex-col items-center justify-between gap-5 border-t border-white/10 pt-9 text-center sm:flex-row sm:text-left">
          <p className="text-sm font-medium text-[#c9c9cf]">© {year} SafeRoute Karachi. Safer Streets. Smarter Karachi.</p>
          <nav aria-label="Legal" className="flex flex-wrap items-center justify-center gap-5 text-sm font-bold text-[#c9c9cf]">
            <Link href="/privacy" className="transition hover:text-white">Privacy Policy</Link>
            <span aria-hidden="true" className="h-3 w-px bg-line" />
            <Link href="/terms" className="transition hover:text-white">Terms &amp; Conditions</Link>
            <span aria-hidden="true" className="h-3 w-px bg-line" />
            <Link href="/contact" className="transition hover:text-white">Contact</Link>
            <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-label="Back to top"
              className="group flex h-12 w-12 items-center justify-center rounded-full border border-crimson/50 bg-crimson/15 text-bright shadow-crimson transition duration-300 hover:-translate-y-1 hover:bg-crimson hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-crimson">
              <Icon name="faArrowUpRightFromSquare" className="-rotate-45 text-xs transition group-hover:-translate-y-0.5" />
            </button>
          </nav>
        </div>
      </div>

      {/* editorial wordmark */}
      <div aria-hidden="true" className="mask-fade-b relative select-none overflow-hidden">
        <p data-footer-word className="whitespace-nowrap text-center font-display text-[clamp(2.9rem,10.4vw,11.5rem)] font-bold leading-[0.92] tracking-mega">
          <span className="text-outline">SAFEROUTE</span>{' '}
          <span className="text-outline-crimson">KARACHI</span>
        </p>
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
    <div ref={ref} className="fixed inset-0 z-[300] flex flex-col items-center justify-center overflow-hidden bg-onyx" aria-hidden="true">
      <div className="grid-pattern absolute inset-0 opacity-60" />
      <div className="crimson-glow absolute inset-0" />
      <div className="relative flex flex-col items-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-[26px] bg-crimson shadow-crimson">
          <Icon name="faShieldHalved" className="text-3xl text-white" />
        </div>
        <p className="mt-6 font-display text-xl font-bold text-white">SafeRoute <span className="text-bright">Karachi</span></p>
        <p className="mt-1 font-heading text-[11px] font-bold uppercase tracking-[0.3em] text-muted">Report · Respond · Protect</p>
        <div className="mt-8 h-1 w-44 overflow-hidden rounded-full bg-deep">
          <div className="h-full w-full origin-left animate-[preload_.9s_cubic-bezier(.22,1,.36,1)_forwards] bg-gradient-to-r from-crimson to-bright" style={{ transform: 'scaleX(0)' }} />
        </div>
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
    <div className="toast-in fixed bottom-5 left-5 z-[140] flex max-w-[calc(100vw-2.5rem)] items-center gap-4 rounded-3xl border border-line bg-charcoal/[.97] p-4 shadow-lift backdrop-blur sm:max-w-sm">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-crimson text-white shadow-crimson">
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
