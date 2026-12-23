'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AREAS, IMAGES } from '@/lib/constants';
import { Icon, Logo, apiFetch, useToast } from './ui';

function AuthShell({ title, subtitle, children, image = IMAGES.cityNight }) {
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <section className="relative hidden overflow-hidden lg:block" aria-hidden="true">
        <Image src={image} alt="" fill priority className="object-cover" sizes="50vw" />
        <div className="hero-vignette absolute inset-0" />
        <div className="absolute inset-x-0 bottom-0 p-12">
          <p className="eyebrow"><Icon name="faShieldHalved" /> SafeRoute Karachi</p>
          <h2 className="mt-4 font-display text-4xl font-bold leading-tight text-white">
            Safer Streets.<br /><span className="text-bright">Smarter Karachi.</span>
          </h2>
          <p className="mt-3 max-w-md leading-relaxed text-soft/85">
            Report road hazards, identify dangerous locations and help communities coordinate
            faster safety improvements — tracked to verified resolution.
          </p>
          <div className="mt-7 flex flex-wrap gap-2.5">
            {['Citizen Reporting', 'Authority Verification', 'Field Teams', 'Verified Resolution'].map((chip) => (
              <span key={chip} className="rounded-full border border-white/25 bg-black/45 px-3.5 py-1.5 font-heading text-xs font-bold text-white backdrop-blur">{chip}</span>
            ))}
          </div>
        </div>
      </section>
      <section className="relative flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="grid-pattern pointer-events-none absolute inset-0 opacity-50" />
        <div className="relative w-full max-w-md">
          <div className="mb-8 flex items-center justify-between">
            <Logo />
            <Link href="/" className="btn-ghost !text-xs">← Back to site</Link>
          </div>
          <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">{title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">{subtitle}</p>
          <div className="mt-7">{children}</div>
        </div>
      </section>
    </main>
  );
}

function PasswordField({ id, label, value, onChange, autoComplete }) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      <div className="relative">
        <Icon name="faLock" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
        <input id={id} type={show ? 'text' : 'password'} className="input !pl-11 !pr-12" value={value}
          onChange={onChange} autoComplete={autoComplete} required placeholder="••••••••" />
        <button type="button" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow((v) => !v)}
          className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-muted transition hover:text-white">
          <Icon name={show ? 'faEyeSlash' : 'faEye'} />
        </button>
      </div>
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

export function LoginForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [form, setForm] = useState({ email: '', password: '', remember: true });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      const data = await apiFetch('/api/auth/login', { method: 'POST', body: JSON.stringify(form) });
      toast(data.message);
      const next = new URLSearchParams(window.location.search).get('next');
      router.push(next && next.startsWith('/') ? next : data.redirect);
      router.refresh();
    } catch (err) {
      setError(err.message);
      toast(err.message, 'error');
    } finally { setBusy(false); }
  };

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to your citizen, authority, field-team or admin portal.">
      <form onSubmit={submit} className="space-y-4" noValidate={false}>
        <ErrorBox error={error} />
        <div>
          <label className="label" htmlFor="login-email">Email address</label>
          <div className="relative">
            <Icon name="faEnvelope" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
            <input id="login-email" type="email" className="input !pl-11" value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} required autoComplete="email"
              placeholder="you@example.com" />
          </div>
        </div>
        <PasswordField id="login-password" label="Password" value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })} autoComplete="current-password" />
        <div className="flex items-center justify-between gap-3">
          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-muted">
            <input type="checkbox" checked={form.remember} onChange={(e) => setForm({ ...form, remember: e.target.checked })}
              className="h-4.5 w-4.5 accent-[#DC2626]" />
            Remember me
          </label>
          <Link href="/forgot-password" className="text-sm font-bold text-bright hover:text-white">Forgot password?</Link>
        </div>
        <button type="submit" disabled={busy} className="btn-primary w-full !py-4 !text-base">
          {busy ? <><span className="spinner" /> Signing in…</> : <><Icon name="faShieldHalved" /> Sign In</>}
        </button>
        <p className="pt-2 text-center text-sm text-muted">
          New to SafeRoute?{' '}
          <Link href="/register" className="font-bold text-bright hover:text-white">Create a citizen account</Link>
        </p>
      </form>
    </AuthShell>
  );
}

export function RegisterForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [form, setForm] = useState({
    name: '', email: '', phone: '', area: 'Clifton', password: '', confirmPassword: '', terms: false,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [verifyUrl, setVerifyUrl] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      const data = await apiFetch('/api/auth/register', { method: 'POST', body: JSON.stringify(form) });
      toast(data.message);
      if (data.verifyUrl) setVerifyUrl(data.verifyUrl);
      else { router.push(data.redirect); router.refresh(); }
    } catch (err) {
      setError(err.message);
      toast(err.message, 'error');
    } finally { setBusy(false); }
  };

  return (
    <AuthShell title="Join SafeRoute" subtitle="Create a free citizen account to report hazards and track verified repairs." image={IMAGES.road}>
      {verifyUrl ? (
        <div className="rounded-3xl border border-crimson/45 bg-crimson/8 p-6 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-crimson text-xl text-white shadow-crimson">
            <Icon name="faEnvelope" />
          </span>
          <h2 className="mt-4 font-display text-xl font-bold text-white">Account created</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Email delivery is not configured on this deployment, so here is your verification link
            (demo mode). In production this arrives by email.
          </p>
          <Link href={verifyUrl} className="btn-primary mt-5 w-full !py-3.5">Verify My Email</Link>
          <Link href="/citizen/dashboard" className="btn-secondary mt-3 w-full !py-3.5">Continue to Dashboard</Link>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <ErrorBox error={error} />
          <div>
            <label className="label" htmlFor="register-name">Full name</label>
            <input id="register-name" className="input" value={form.name} autoComplete="name"
              onChange={(e) => setForm({ ...form, name: e.target.value })} required placeholder="Your full name" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="register-email">Email</label>
              <input id="register-email" type="email" className="input" value={form.email} autoComplete="email"
                onChange={(e) => setForm({ ...form, email: e.target.value })} required placeholder="you@example.com" />
            </div>
            <div>
              <label className="label" htmlFor="register-phone">Phone</label>
              <input id="register-phone" className="input" value={form.phone} autoComplete="tel"
                onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+92 3xx xxxxxxx" />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="register-area">Home area</label>
            <select id="register-area" className="input" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })}>
              {AREAS.map((a) => <option key={a.name}>{a.name}</option>)}
            </select>
          </div>
          <PasswordField id="register-password" label="Password (min 8 characters)" value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })} autoComplete="new-password" />
          <PasswordField id="register-confirm" label="Confirm password" value={form.confirmPassword}
            onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} autoComplete="new-password" />
          <label className="flex cursor-pointer items-start gap-2.5 text-sm leading-relaxed text-muted">
            <input type="checkbox" checked={form.terms} onChange={(e) => setForm({ ...form, terms: e.target.checked })}
              className="mt-1 h-4 w-4 shrink-0 accent-[#DC2626]" required />
            <span>I accept the <Link href="/terms" className="font-bold text-bright hover:text-white">Terms &amp; Conditions</Link> and{' '}
              <Link href="/privacy" className="font-bold text-bright hover:text-white">Privacy Policy</Link>.</span>
          </label>
          <button type="submit" disabled={busy} className="btn-primary w-full !py-4 !text-base">
            {busy ? <><span className="spinner" /> Creating account…</> : <><Icon name="faShieldHalved" /> Create Citizen Account</>}
          </button>
          <p className="text-center text-xs leading-relaxed text-muted">
            Authority and Field Team accounts are provisioned by administrators — public registration is citizen-only.
          </p>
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
  const [result, setResult] = useState(null);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      const data = await apiFetch('/api/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) });
      setResult(data);
      toast('Password reset instructions prepared.');
    } catch (err) { toast(err.message, 'error'); } finally { setBusy(false); }
  };
  return (
    <AuthShell title="Forgot password?" subtitle="Enter your account email and we will prepare a secure reset link." image={IMAGES.street}>
      {result ? (
        <div className="rounded-3xl border border-line bg-charcoal p-6 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-crimson text-xl text-white shadow-crimson">
            <Icon name="faEnvelope" />
          </span>
          <p className="mt-4 text-sm leading-relaxed text-muted">{result.message}</p>
          {result.resetUrl && <Link href={result.resetUrl} className="btn-primary mt-5 w-full !py-3.5">Reset My Password (demo link)</Link>}
          <Link href="/login" className="btn-secondary mt-3 w-full !py-3.5">Back to Sign In</Link>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="label" htmlFor="forgot-email">Email address</label>
            <input id="forgot-email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" />
          </div>
          <button type="submit" disabled={busy} className="btn-primary w-full !py-4">
            {busy ? <><span className="spinner" /> Preparing link…</> : 'Send Reset Link'}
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
  const [error, setError] = useState('');
  useEffect(() => {
    setToken(new URLSearchParams(window.location.search).get('token') || '');
  }, []);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError('');
    try {
      const data = await apiFetch('/api/auth/reset-password', {
        method: 'POST', body: JSON.stringify({ token, ...form }),
      });
      toast(data.message);
      router.push('/login');
    } catch (err) { setError(err.message); toast(err.message, 'error'); } finally { setBusy(false); }
  };
  return (
    <AuthShell title="Set a new password" subtitle="Choose a strong password of at least 8 characters." image={IMAGES.lights}>
      <form onSubmit={submit} className="space-y-4">
        <ErrorBox error={error} />
        {!token && <p className="rounded-2xl border border-amberwarn/50 bg-amberwarn/10 px-4 py-3 text-sm text-soft">No reset token in this link. Request a fresh link from Forgot Password.</p>}
        <PasswordField id="reset-password" label="New password" value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })} autoComplete="new-password" />
        <PasswordField id="reset-confirm" label="Confirm new password" value={form.confirmPassword}
          onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} autoComplete="new-password" />
        <button type="submit" disabled={busy || !token} className="btn-primary w-full !py-4">
          {busy ? <><span className="spinner" /> Updating…</> : 'Update Password'}
        </button>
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
    <AuthShell title="Email verification" subtitle="Confirming your SafeRoute Karachi account." image={IMAGES.skyline}>
      <div className="rounded-3xl border border-line bg-charcoal p-6 text-center">
        <span className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full text-xl text-white ${state === 'error' ? 'bg-deep' : 'bg-crimson shadow-crimson'}`}>
          {state === 'working' ? <span className="spinner" /> : <Icon name={state === 'done' ? 'faCircleCheck' : 'faTriangleExclamation'} />}
        </span>
        <p className="mt-4 text-sm leading-relaxed text-muted">{message}</p>
        <Link href="/login" className="btn-primary mt-5 w-full !py-3.5">Continue to Sign In</Link>
      </div>
    </AuthShell>
  );
}

export function Unauthorized() {
  return (
    <AuthShell title="Access restricted" subtitle="Your account role does not have permission to open that portal." image={IMAGES.downtown}>
      <div className="rounded-3xl border border-crimson/45 bg-crimson/8 p-6 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-crimson text-xl text-white shadow-crimson">
          <Icon name="faLock" />
        </span>
        <p className="mt-4 text-sm leading-relaxed text-muted">
          SafeRoute portals are role-protected on the server. Sign in with the correct account,
          or return to the public website.
        </p>
        <Link href="/login" className="btn-primary mt-5 w-full !py-3.5">Sign In</Link>
        <Link href="/" className="btn-secondary mt-3 w-full !py-3.5">Back to Homepage</Link>
      </div>
    </AuthShell>
  );
}
