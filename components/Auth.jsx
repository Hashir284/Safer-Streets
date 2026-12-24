'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AREAS, IMAGES } from '@/lib/constants';
import { Icon, Logo, apiFetch, useToast } from './ui';

/* Cinematic split-screen shell: Karachi image panel + editorial form column.
   GSAP stagger entrance (reduced-motion safe, cleaned up). Inputs are never
   re-mounted by the animation — it only transforms wrapper blocks. */
function AuthShell({ title, subtitle, children, image = IMAGES.cityNight, eyebrow = 'SafeRoute Karachi' }) {
  const rootRef = useRef(null);
  useEffect(() => {
    let ctx; let cancelled = false;
    (async () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const gsap = (await import('gsap')).default;
      if (cancelled || !rootRef.current) return;
      ctx = gsap.context(() => {
        gsap.fromTo('[data-auth-in]', { opacity: 0, y: 26 },
          { opacity: 1, y: 0, duration: 0.85, stagger: 0.09, ease: 'power3.out', clearProps: 'transform,opacity' });
        gsap.fromTo('[data-auth-img]', { scale: 1.12 }, { scale: 1, duration: 1.8, ease: 'power2.out' });
      }, rootRef);
    })();
    return () => { cancelled = true; ctx?.revert(); };
  }, []);

  return (
    <main ref={rootRef} className="grid min-h-screen bg-onyx lg:grid-cols-[1.08fr_1fr]">
      {/* Image panel — full height on desktop, cinematic banner on mobile */}
      <section className="relative h-52 overflow-hidden sm:h-64 lg:h-auto lg:min-h-screen" aria-hidden="true">
        <div data-auth-img className="absolute inset-0">
          <Image src={image} alt="" fill priority className="object-cover" sizes="(max-width:1024px) 100vw, 54vw" />
        </div>
        <div className="hero-vignette absolute inset-0" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111111] via-transparent to-[#111111]/40 lg:bg-gradient-to-r lg:from-transparent lg:via-transparent lg:to-[#111111]/55" />
        <span className="absolute left-0 top-0 h-full w-1 bg-gradient-to-b from-crimson via-bright to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 lg:p-12 xl:p-16">
          <p data-auth-in className="eyebrow"><Icon name="faShieldHalved" /> SafeRoute Karachi</p>
          <h2 data-auth-in className="mt-3 font-display text-3xl font-bold leading-[1.05] tracking-tight text-white sm:text-4xl lg:mt-5 lg:text-6xl">
            Safer Streets.<br /><span className="text-bright">Smarter Karachi.</span>
          </h2>
          <p data-auth-in className="mt-3 hidden max-w-md leading-relaxed text-soft/85 lg:block">
            Report road hazards, identify dangerous locations and help communities coordinate
            faster safety improvements — tracked to verified resolution.
          </p>
          <div data-auth-in className="mt-7 hidden flex-wrap gap-2.5 lg:flex">
            {['Citizen Reporting', 'Authority Verification', 'Field Teams', 'Verified Resolution'].map((chip, i) => (
              <span key={chip} className="flex items-center gap-2 rounded-full border border-white/25 bg-black/45 px-3.5 py-1.5 font-heading text-xs font-bold text-white backdrop-blur">
                <span className="font-display text-bright">0{i + 1}</span>{chip}
              </span>
            ))}
          </div>
        </div>
        <p className="absolute right-6 top-6 hidden font-heading text-[10px] font-bold uppercase tracking-[0.34em] text-white/60 lg:block [writing-mode:vertical-rl]">
          Report — Respond — Protect
        </p>
      </section>

      {/* Form column */}
      <section className="relative flex items-start justify-center px-4 py-10 sm:px-8 lg:items-center lg:py-14">
        <div className="grid-pattern pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
        <div className="crimson-glow pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative w-full max-w-[480px]">
          <div data-auth-in className="mb-8 flex items-center justify-between gap-3">
            <Logo />
            <Link href="/" className="btn-ghost !px-3 !text-xs">
              <Icon name="faArrowLeft" className="text-[10px]" /> Back to site
            </Link>
          </div>
          <p data-auth-in className="eyebrow">{eyebrow}</p>
          <h1 data-auth-in className="mt-3 font-display text-3xl font-bold leading-tight tracking-tight text-white sm:text-[40px]">{title}</h1>
          <p data-auth-in className="mt-2.5 max-w-md text-sm leading-relaxed text-muted">{subtitle}</p>
          <span data-auth-in className="mt-6 block h-1 w-16 rounded-full bg-gradient-to-r from-crimson to-bright" aria-hidden="true" />
          <div data-auth-in className="mt-7">{children}</div>
          <p data-auth-in className="mt-9 flex items-center gap-2 text-[11px] leading-relaxed text-muted">
            <Icon name="faLock" className="shrink-0 text-bright/80" />
            Role-protected portals. Your email and phone are never shown on public maps or reports.
          </p>
        </div>
      </section>
    </main>
  );
}

function Field({ id, label, icon, hint, error, children }) {
  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      <div className="relative">
        {icon && <Icon name={icon} className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-muted" />}
        {children}
      </div>
      {error
        ? <p className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-bright" role="alert"><Icon name="faCircleExclamation" />{error}</p>
        : hint && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
    </div>
  );
}

function PasswordField({ id, label, value, onChange, autoComplete, error }) {
  const [show, setShow] = useState(false);
  return (
    <Field id={id} label={label} icon="faLock" error={error}>
      <input id={id} type={show ? 'text' : 'password'}
        className={`input !pl-11 !pr-12 ${error ? '!border-crimson' : ''}`} value={value}
        onChange={onChange} autoComplete={autoComplete} required placeholder="••••••••"
        aria-invalid={error ? 'true' : undefined} />
      <button type="button" aria-label={show ? 'Hide password' : 'Show password'} aria-pressed={show}
        onClick={() => setShow((v) => !v)}
        className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-muted transition hover:bg-deep hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-crimson">
        <Icon name={show ? 'faEyeSlash' : 'faEye'} />
      </button>
    </Field>
  );
}

export function passwordChecks(password = '') {
  return [
    { label: 'At least 8 characters', ok: password.length >= 8 },
    { label: 'A letter (a–z)', ok: /[a-zA-Z]/.test(password) },
    { label: 'A number (0–9)', ok: /\d/.test(password) },
    { label: 'A symbol (! @ # …)', ok: /[^a-zA-Z0-9]/.test(password) },
  ];
}

function PasswordStrength({ password }) {
  const checks = passwordChecks(password);
  const score = checks.filter((c) => c.ok).length;
  const label = !password ? 'Password strength' : score <= 1 ? 'Weak' : score === 2 ? 'Fair' : score === 3 ? 'Strong' : 'Excellent';
  return (
    <div className="rounded-2xl border border-line bg-onyx/70 px-4 py-3.5" aria-live="polite">
      <div className="flex items-center justify-between">
        <p className="font-heading text-[11px] font-bold uppercase tracking-wider text-muted">{label}</p>
        <p className="font-heading text-[11px] font-bold text-muted">{score}/4</p>
      </div>
      <div className="mt-2 flex gap-1.5" role="progressbar" aria-valuenow={score} aria-valuemin="0" aria-valuemax="4" aria-label="Password strength">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${i < score ? (score <= 1 ? 'bg-crimson' : 'bg-gradient-to-r from-crimson to-bright') : 'bg-deep'}`} />
        ))}
      </div>
      <ul className="mt-3 grid grid-cols-1 gap-1.5 min-[420px]:grid-cols-2">
        {checks.map((c) => (
          <li key={c.label} className={`flex items-center gap-2 text-xs ${c.ok ? 'font-semibold text-white' : 'text-muted'}`}>
            <span className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full text-[9px] ${c.ok ? 'bg-crimson text-white' : 'border border-line text-muted'}`}>
              <Icon name={c.ok ? 'faCheck' : 'faXmark'} />
            </span>
            {c.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

function ErrorBox({ error }) {
  if (!error) return null;
  return (
    <p className="flex items-start gap-2.5 rounded-2xl border border-crimson/55 bg-crimson/12 px-4 py-3.5 text-sm font-medium text-white" role="alert">
      <Icon name="faTriangleExclamation" className="mt-0.5 shrink-0 text-bright" />{error}
    </p>
  );
}

function SuccessPanel({ icon = 'faCircleCheck', title, children }) {
  return (
    <div className="relative overflow-hidden rounded-[28px] border border-crimson/40 bg-charcoal p-6 text-center shadow-premium sm:p-8">
      <div className="crimson-glow pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="relative">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-crimson text-2xl text-white shadow-crimson">
          <Icon name={icon} />
        </span>
        {title && <h2 className="mt-5 font-display text-2xl font-bold text-white">{title}</h2>}
        {children}
      </div>
    </div>
  );
}

/* One-tap demo accounts (owner-ordered). Passwords come ONLY from
   NEXT_PUBLIC_DEMO_* env vars set in the hosting dashboard — never committed.
   A card renders only when its env password is present. */
const DEMO_ACCOUNTS = [
  { role: 'admin', label: 'Super Admin', icon: 'faCrown', email: 'admin@saferoute.pk', password: process.env.NEXT_PUBLIC_DEMO_ADMIN_PASSWORD, blurb: 'Full system control' },
  { role: 'authority', label: 'Municipal Authority', icon: 'faLandmark', email: 'authority@saferoute.pk', password: process.env.NEXT_PUBLIC_DEMO_AUTHORITY_PASSWORD, blurb: 'Verify & assign reports' },
  { role: 'field-team', label: 'Field Team', icon: 'faHelmetSafety', email: 'fieldteam@saferoute.pk', password: process.env.NEXT_PUBLIC_DEMO_FIELD_TEAM_PASSWORD, blurb: 'Complete assigned work' },
  { role: 'citizen', label: 'Citizen', icon: 'faUser', email: 'citizen@saferoute.pk', password: process.env.NEXT_PUBLIC_DEMO_CITIZEN_PASSWORD, blurb: 'Report & track hazards' },
].filter((d) => d.password);

export function LoginForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [form, setForm] = useState({ email: '', password: '', remember: true });
  const [busy, setBusy] = useState(false);
  const [demoBusy, setDemoBusy] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const doLogin = async (credentials) => {
    setBusy(true); setError('');
    try {
      const data = await apiFetch('/api/auth/login', { method: 'POST', body: JSON.stringify(credentials) });
      setDone(true);
      toast(data.message);
      const next = new URLSearchParams(window.location.search).get('next');
      router.push(next && next.startsWith('/') ? next : data.redirect);
      router.refresh();
      return true;
    } catch (err) {
      setError(err.message);
      toast(err.message, 'error');
      return false;
    } finally { setBusy(false); }
  };

  const submit = async (e) => {
    e.preventDefault();
    await doLogin(form);
  };

  const demoLogin = async (demo) => {
    if (busy || done) return;
    setDemoBusy(demo.role);
    setError('');
    // Fill the inputs visibly first, then sign in.
    setForm({ email: demo.email, password: demo.password, remember: true });
    toast(`Signing in as ${demo.label}…`);
    await new Promise((r) => setTimeout(r, 450));
    const ok = await doLogin({ email: demo.email, password: demo.password, remember: true });
    if (!ok) setDemoBusy('');
  };

  return (
    <AuthShell title="Welcome back" eyebrow="Sign in" subtitle="Sign in to your citizen, authority, field-team or admin portal.">
      <form onSubmit={submit} className="space-y-4">
        <ErrorBox error={error} />
        <Field id="login-email" label="Email address" icon="faEnvelope">
          <input id="login-email" type="email" className="input !pl-11" value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })} required autoComplete="email"
            inputMode="email" placeholder="you@example.com" />
        </Field>
        <PasswordField id="login-password" label="Password" value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })} autoComplete="current-password" />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex min-h-10 cursor-pointer items-center gap-2.5 text-sm text-muted">
            <input type="checkbox" checked={form.remember} onChange={(e) => setForm({ ...form, remember: e.target.checked })}
              className="h-5 w-5 shrink-0 accent-[#DC2626]" />
            Remember me
          </label>
          <Link href="/forgot-password" className="py-2 text-sm font-bold text-bright transition hover:text-white">Forgot password?</Link>
        </div>
        <button type="submit" disabled={busy || done} aria-busy={busy}
          className="btn-primary w-full !py-4 !text-base disabled:cursor-not-allowed disabled:opacity-70">
          {done ? <><Icon name="faCircleCheck" /> Signed in — opening your portal…</>
            : busy ? <><span className="spinner" /> Signing in…</>
            : <><Icon name="faShieldHalved" /> Sign In <Icon name="faArrowRight" className="text-xs" /></>}
        </button>
        <div className="flex items-center gap-3 pt-1" aria-hidden="true">
          <span className="h-px flex-1 bg-line" /><span className="font-heading text-[10px] font-bold uppercase tracking-[0.2em] text-muted">New here?</span><span className="h-px flex-1 bg-line" />
        </div>
        <p className="text-center text-sm text-muted">
          New to SafeRoute?{' '}
          <Link href="/register" className="font-bold text-bright hover:text-white">Create a citizen account</Link>
        </p>
      </form>

      {DEMO_ACCOUNTS.length > 0 && (
        <section aria-label="Demo accounts" className="mt-8">
          <div className="flex items-center gap-3" aria-hidden="true">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-crimson/60" />
            <span className="flex items-center gap-2 font-heading text-[10px] font-bold uppercase tracking-[0.24em] text-bright">
              <Icon name="faBolt" /> Demo Accounts — One Tap Login
            </span>
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-crimson/60" />
          </div>
          <div className="mt-4 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
            {DEMO_ACCOUNTS.map((demo) => {
              const loading = demoBusy === demo.role;
              return (
                <button key={demo.role} type="button" onClick={() => demoLogin(demo)}
                  disabled={busy || done} aria-busy={loading}
                  aria-label={`Sign in as demo ${demo.label}`}
                  className="group relative overflow-hidden rounded-2xl border border-line bg-charcoal/90 p-4 text-left shadow-premium transition duration-300 hover:-translate-y-0.5 hover:border-crimson/70 hover:shadow-crimson focus-visible:outline focus-visible:outline-2 focus-visible:outline-crimson disabled:cursor-not-allowed disabled:opacity-60">
                  <span className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-crimson to-bright opacity-70 transition group-hover:opacity-100" aria-hidden="true" />
                  <span className="flex items-start justify-between gap-2">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-crimson/15 text-base text-bright ring-1 ring-crimson/40 transition group-hover:bg-crimson group-hover:text-white">
                      {loading ? <span className="spinner" aria-hidden="true" /> : <Icon name={demo.icon} />}
                    </span>
                    <span className="flex items-center gap-1 rounded-full border border-line bg-onyx/70 px-2 py-0.5 font-heading text-[9px] font-bold uppercase tracking-widest text-muted">
                      <Icon name="faBolt" className="text-[8px] text-bright" /> Demo
                    </span>
                  </span>
                  <span className="mt-3 block font-heading text-sm font-bold text-white">{demo.label}</span>
                  <span className="block text-[11px] text-muted">{demo.blurb}</span>
                  <span className="mt-2.5 flex items-center gap-1.5 text-xs text-soft/90">
                    <Icon name="faEnvelope" className="shrink-0 text-[10px] text-bright/80" />
                    <span className="truncate">{demo.email}</span>
                  </span>
                  <span className="mt-1 flex items-center gap-1.5 text-xs text-soft/90">
                    <Icon name="faLock" className="shrink-0 text-[10px] text-bright/80" />
                    <span className="truncate font-mono text-[11px]">{demo.password}</span>
                  </span>
                  <span className="mt-3 flex items-center gap-1.5 font-heading text-[11px] font-bold uppercase tracking-wider text-bright">
                    {loading ? 'Signing in…' : <>Tap to sign in <Icon name="faArrowRight" className="text-[9px] transition group-hover:translate-x-0.5" /></>}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] text-muted">
            <Icon name="faCircleInfo" className="text-bright/70" />
            Demo accounts for exploring every portal — tap a card to enter instantly.
          </p>
        </section>
      )}
    </AuthShell>
  );
}

const REGISTER_STEPS = [
  { id: 'personal', label: 'Personal details', icon: 'faUser' },
  { id: 'account', label: 'Account & password', icon: 'faLock' },
  { id: 'review', label: 'Review & terms', icon: 'faListCheck' },
];

export function RegisterForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [form, setForm] = useState({
    name: '', email: '', phone: '', area: 'Clifton', password: '', confirmPassword: '', terms: false,
  });
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [verifyUrl, setVerifyUrl] = useState('');
  const set = (patch) => { setForm((f) => ({ ...f, ...patch })); setFieldError(''); };

  const validateStep = (s) => {
    if (s === 0) {
      if (form.name.trim().length < 2) return 'Enter your full name to continue.';
      if (form.phone && form.phone.replace(/\D/g, '').length < 7) return 'That phone number looks too short — or leave it blank.';
      if (!form.area) return 'Select your home area.';
    }
    if (s === 1) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return 'Enter a valid email address.';
      if (form.password.length < 8) return 'Password must be at least 8 characters.';
      if (form.password !== form.confirmPassword) return 'Passwords do not match.';
    }
    if (s === 2 && !form.terms) return 'Please accept the Terms & Conditions and Privacy Policy.';
    return '';
  };

  const goNext = () => {
    const err = validateStep(step);
    if (err) { setFieldError(err); toast(err, 'error'); return; }
    setError(''); setFieldError('');
    setStep((s) => Math.min(2, s + 1));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (step < 2) { goNext(); return; }
    for (let s = 0; s <= 2; s += 1) {
      const err = validateStep(s);
      if (err) { setStep(s); setFieldError(err); toast(err, 'error'); return; }
    }
    setBusy(true); setError(''); setFieldError('');
    try {
      const data = await apiFetch('/api/auth/register', { method: 'POST', body: JSON.stringify(form) });
      toast(data.message);
      if (data.verifyUrl) setVerifyUrl(data.verifyUrl);
      else { router.push(data.redirect); router.refresh(); }
    } catch (err) {
      setError(err.message);
      toast(err.message, 'error');
      // Duplicate-email / account errors belong to the account step.
      if (/email|already|exists|registered|duplicate/i.test(err.message)) setStep(1);
    } finally { setBusy(false); }
  };

  return (
    <AuthShell title="Join SafeRoute" eyebrow="Create account"
      subtitle="Create a free citizen account to report hazards and track verified repairs." image={IMAGES.road}>
      {verifyUrl ? (
        <SuccessPanel icon="faEnvelope" title="Account created">
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Email delivery is not configured on this deployment, so here is your verification link
            (demo mode). In production this arrives by email.
          </p>
          <Link href={verifyUrl} className="btn-primary mt-6 w-full !py-3.5">Verify My Email</Link>
          <Link href="/citizen/dashboard" className="btn-secondary mt-3 w-full !py-3.5">Continue to Dashboard</Link>
        </SuccessPanel>
      ) : (
        <form onSubmit={submit} className="space-y-5" noValidate>
          {/* Progress */}
          <ol className="flex items-start" aria-label="Registration progress">
            {REGISTER_STEPS.map((s, i) => (
              <li key={s.id} className={`flex items-start ${i < 2 ? 'flex-1' : ''}`}>
                <button type="button" disabled={i > step} onClick={() => i < step && setStep(i)}
                  aria-current={i === step ? 'step' : undefined}
                  aria-label={`Step ${i + 1}: ${s.label}${i < step ? ' (completed)' : ''}`}
                  className="group flex flex-col items-center gap-1.5 disabled:cursor-default">
                  <span className={`flex h-11 w-11 items-center justify-center rounded-full border-2 font-display text-sm font-bold transition ${
                    i < step ? 'border-crimson bg-crimson text-white shadow-crimson'
                    : i === step ? 'border-crimson bg-crimson/15 text-bright'
                    : 'border-line bg-charcoal text-muted'}`}>
                    {i < step ? <Icon name="faCheck" /> : <Icon name={s.icon} />}
                  </span>
                  <span className={`max-w-[92px] text-center font-heading text-[10px] font-bold uppercase leading-tight tracking-wider ${i === step ? 'text-white' : 'text-muted'}`}>
                    {s.label}
                  </span>
                </button>
                {i < 2 && (
                  <span className="mx-2 mt-5 h-0.5 flex-1 overflow-hidden rounded-full bg-deep" aria-hidden="true">
                    <span className={`block h-full rounded-full bg-gradient-to-r from-crimson to-bright transition-all duration-500 ${i < step ? 'w-full' : 'w-0'}`} />
                  </span>
                )}
              </li>
            ))}
          </ol>
          <p className="font-heading text-[11px] font-bold uppercase tracking-[0.18em] text-muted" aria-live="polite">
            Step {step + 1} of 3 — {REGISTER_STEPS[step].label}
          </p>

          <ErrorBox error={error} />
          <ErrorBox error={fieldError} />

          {/* All steps stay mounted (hidden) so typing focus/state is never lost. */}
          <div className={step === 0 ? 'space-y-4' : 'hidden'} aria-hidden={step !== 0}>
            <Field id="register-name" label="Full name *" icon="faUser">
              <input id="register-name" className="input !pl-11" value={form.name} autoComplete="name"
                onChange={(e) => set({ name: e.target.value })} placeholder="Your full name" />
            </Field>
            <Field id="register-phone" label="Phone (optional)" icon="faPhone" hint="Only used for report follow-ups — never shown publicly.">
              <input id="register-phone" className="input !pl-11" value={form.phone} autoComplete="tel" inputMode="tel"
                onChange={(e) => set({ phone: e.target.value })} placeholder="+92 3xx xxxxxxx" />
            </Field>
            <Field id="register-area" label="Home area" icon="faLocationDot">
              <select id="register-area" className="input !pl-11" value={form.area} onChange={(e) => set({ area: e.target.value })}>
                {AREAS.map((a) => <option key={a.name}>{a.name}</option>)}
              </select>
            </Field>
          </div>

          <div className={step === 1 ? 'space-y-4' : 'hidden'} aria-hidden={step !== 1}>
            <Field id="register-email" label="Email address *" icon="faEnvelope" hint="This is your sign-in ID.">
              <input id="register-email" type="email" className="input !pl-11" value={form.email} autoComplete="email" inputMode="email"
                onChange={(e) => set({ email: e.target.value })} placeholder="you@example.com" />
            </Field>
            <PasswordField id="register-password" label="Password (min 8 characters) *" value={form.password}
              onChange={(e) => set({ password: e.target.value })} autoComplete="new-password" />
            <PasswordStrength password={form.password} />
            <PasswordField id="register-confirm" label="Confirm password *" value={form.confirmPassword}
              onChange={(e) => set({ confirmPassword: e.target.value })} autoComplete="new-password"
              error={form.confirmPassword && form.password !== form.confirmPassword ? 'Passwords do not match yet.' : ''} />
          </div>

          <div className={step === 2 ? 'space-y-4' : 'hidden'} aria-hidden={step !== 2}>
            <dl className="overflow-hidden rounded-3xl border border-line bg-charcoal">
              {[
                ['Full name', form.name || '—', 0], ['Home area', form.area, 0],
                ['Phone', form.phone || 'Not provided', 0], ['Email', form.email || '—', 1],
                ['Account type', 'Citizen', null],
              ].map(([k, v, editStep]) => (
                <div key={k} className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5 last:border-0">
                  <div className="min-w-0">
                    <dt className="font-heading text-[10px] font-bold uppercase tracking-[0.16em] text-muted">{k}</dt>
                    <dd className="mt-0.5 truncate text-sm font-semibold text-white">{v}</dd>
                  </div>
                  {editStep !== null && (
                    <button type="button" onClick={() => setStep(editStep)}
                      className="shrink-0 rounded-full border border-line px-3.5 py-1.5 font-heading text-[11px] font-bold text-muted transition hover:border-crimson hover:text-white">
                      Edit
                    </button>
                  )}
                </div>
              ))}
            </dl>
            <p className="flex items-start gap-2.5 rounded-2xl border border-line bg-onyx/70 px-4 py-3.5 text-xs leading-relaxed text-muted">
              <Icon name="faBuildingShield" className="mt-0.5 shrink-0 text-bright" />
              Authority and Field Team accounts are provisioned by administrators — public registration is citizen-only.
            </p>
            <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-line bg-charcoal px-4 py-4 text-sm leading-relaxed text-muted transition hover:border-crimson/50">
              <input type="checkbox" checked={form.terms} onChange={(e) => set({ terms: e.target.checked })}
                className="mt-0.5 h-5 w-5 shrink-0 accent-[#DC2626]" />
              <span>I accept the <Link href="/terms" className="font-bold text-bright hover:text-white">Terms &amp; Conditions</Link> and{' '}
                <Link href="/privacy" className="font-bold text-bright hover:text-white">Privacy Policy</Link>.</span>
            </label>
          </div>

          <div className="flex gap-3">
            {step > 0 && (
              <button type="button" onClick={() => { setStep((s) => s - 1); setFieldError(''); }}
                className="btn-secondary !px-6 !py-4">
                <Icon name="faArrowLeft" className="text-xs" /> Back
              </button>
            )}
            <button type="submit" disabled={busy} aria-busy={busy}
              className="btn-primary flex-1 !py-4 !text-base disabled:cursor-not-allowed disabled:opacity-70">
              {busy ? <><span className="spinner" /> Creating account…</>
                : step < 2 ? <>Continue <Icon name="faArrowRight" className="text-xs" /></>
                : <><Icon name="faShieldHalved" /> Create Citizen Account</>}
            </button>
          </div>
          <p className="text-center text-sm text-muted">
            Already registered? <Link href="/login" className="font-bold text-bright hover:text-white">Sign in</Link>
          </p>
        </form>
      )}
    </AuthShell>
  );
}

export function ForgotForm() {
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError('');
    try {
      const data = await apiFetch('/api/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) });
      setResult(data);
      toast('Password reset instructions prepared.');
    } catch (err) { setError(err.message); toast(err.message, 'error'); } finally { setBusy(false); }
  };
  return (
    <AuthShell title="Forgot password?" eyebrow="Account recovery"
      subtitle="Enter your account email and we will prepare a secure reset link." image={IMAGES.street}>
      {result ? (
        <SuccessPanel icon="faEnvelope" title="Check your inbox">
          <p className="mt-2 text-sm leading-relaxed text-muted">{result.message}</p>
          {result.resetUrl && <Link href={result.resetUrl} className="btn-primary mt-6 w-full !py-3.5">Reset My Password (demo link)</Link>}
          <Link href="/login" className="btn-secondary mt-3 w-full !py-3.5">Back to Sign In</Link>
        </SuccessPanel>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <ErrorBox error={error} />
          <Field id="forgot-email" label="Email address" icon="faEnvelope">
            <input id="forgot-email" type="email" className="input !pl-11" value={email} autoComplete="email" inputMode="email"
              onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" />
          </Field>
          <button type="submit" disabled={busy} aria-busy={busy} className="btn-primary w-full !py-4 disabled:opacity-70">
            {busy ? <><span className="spinner" /> Preparing link…</> : <><Icon name="faEnvelope" /> Send Reset Link</>}
          </button>
          <p className="text-center text-sm text-muted">
            Remembered it? <Link href="/login" className="font-bold text-bright hover:text-white">Sign in</Link>
          </p>
        </form>
      )}
    </AuthShell>
  );
}

export function ResetForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [token, setToken] = useState('');
  const [form, setForm] = useState({ password: '', confirmPassword: '' });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    setToken(new URLSearchParams(window.location.search).get('token') || '');
  }, []);
  const submit = async (e) => {
    e.preventDefault();
    if (form.password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    if (form.password !== form.confirmPassword) { setError('Passwords do not match.'); return; }
    setBusy(true); setError('');
    try {
      const data = await apiFetch('/api/auth/reset-password', {
        method: 'POST', body: JSON.stringify({ token, ...form }),
      });
      setDone(true);
      toast(data.message);
      router.push('/login');
    } catch (err) { setError(err.message); toast(err.message, 'error'); } finally { setBusy(false); }
  };
  return (
    <AuthShell title="Set a new password" eyebrow="Account recovery"
      subtitle="Choose a strong password of at least 8 characters." image={IMAGES.lights}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <ErrorBox error={error} />
        {!token && (
          <p className="flex items-start gap-2.5 rounded-2xl border border-amberwarn/50 bg-amberwarn/10 px-4 py-3.5 text-sm text-soft" role="alert">
            <Icon name="faTriangleExclamation" className="mt-0.5 shrink-0 text-amberwarn" />
            No reset token in this link. Request a fresh link from Forgot Password.
          </p>
        )}
        <PasswordField id="reset-password" label="New password" value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })} autoComplete="new-password" />
        <PasswordStrength password={form.password} />
        <PasswordField id="reset-confirm" label="Confirm new password" value={form.confirmPassword}
          onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} autoComplete="new-password"
          error={form.confirmPassword && form.password !== form.confirmPassword ? 'Passwords do not match yet.' : ''} />
        <button type="submit" disabled={busy || !token || done} aria-busy={busy}
          className="btn-primary w-full !py-4 disabled:cursor-not-allowed disabled:opacity-60">
          {done ? <><Icon name="faCircleCheck" /> Password updated — sign in</>
            : busy ? <><span className="spinner" /> Updating…</>
            : <><Icon name="faLock" /> Update Password</>}
        </button>
        <p className="text-center text-sm text-muted">
          <Link href="/forgot-password" className="font-bold text-bright hover:text-white">Request a new reset link</Link>
        </p>
      </form>
    </AuthShell>
  );
}

export function VerifyEmail() {
  const { toast } = useToast();
  const [state, setState] = useState('working');
  const [message, setMessage] = useState('Verifying your email…');
  useEffect(() => {
    const token = new URLSearchParams(window.location.search).get('token') || '';
    if (!token) { setState('error'); setMessage('No verification token in this link.'); return; }
    apiFetch('/api/auth/verify-email', { method: 'POST', body: JSON.stringify({ token }) })
      .then((data) => { setState('done'); setMessage(data.message); toast(data.message); })
      .catch((err) => { setState('error'); setMessage(err.message); toast(err.message, 'error'); });
  }, [toast]);
  return (
    <AuthShell title="Email verification" eyebrow="Almost there"
      subtitle="Confirming your SafeRoute Karachi account." image={IMAGES.skyline}>
      <SuccessPanel
        icon={state === 'done' ? 'faCircleCheck' : state === 'error' ? 'faTriangleExclamation' : 'faEnvelope'}
        title={state === 'done' ? 'Email verified' : state === 'error' ? 'Verification failed' : 'Verifying…'}>
        {state === 'working' && <p className="mt-3 flex items-center justify-center gap-2 text-sm text-muted"><span className="spinner" /> Checking your secure link…</p>}
        <p className="mt-2 text-sm leading-relaxed text-muted" role="status">{message}</p>
        <Link href="/login" className="btn-primary mt-6 w-full !py-3.5">Continue to Sign In</Link>
        {state === 'error' && <Link href="/register" className="btn-secondary mt-3 w-full !py-3.5">Create an Account</Link>}
      </SuccessPanel>
    </AuthShell>
  );
}

export function Unauthorized() {
  return (
    <AuthShell title="Access restricted" eyebrow="Role-protected portal"
      subtitle="Your account role does not have permission to open that portal." image={IMAGES.downtown}>
      <SuccessPanel icon="faLock" title="Wrong portal for this account">
        <p className="mt-2 text-sm leading-relaxed text-muted">
          SafeRoute portals are role-protected on the server. Sign in with the correct account,
          or return to the public website.
        </p>
        <Link href="/login" className="btn-primary mt-6 w-full !py-3.5">Sign In</Link>
        <Link href="/" className="btn-secondary mt-3 w-full !py-3.5">Back to Homepage</Link>
      </SuccessPanel>
    </AuthShell>
  );
}
