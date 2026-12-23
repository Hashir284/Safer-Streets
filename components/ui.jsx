'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faShieldHalved, faTriangleExclamation, faCircleCheck, faCircleInfo, faXmark,
  faRoadCircleExclamation, faRoad, faLightbulb, faTrafficLight, faSignsPost,
  faArrowsSplitUpAndLeft, faPersonWalking, faBan, faPersonWalkingArrowRight,
  faBolt, faHelmetSafety, faTree, faWater, faMapLocationDot, faBell,
  faChartLine, faUsers, faClipboardList, faScrewdriverWrench, faGear,
  faHouse, faFileLines, faLocationDot, faBookmark, faCircleQuestion,
  faUser, faRightFromBracket, faMagnifyingGlass, faBars, faChevronDown,
  faRobot, faRoute, faCamera, faClock, faFlag, faLayerGroup, faCity,
  faBuildingShield, faListCheck, faGaugeHigh, faDatabase, faPlug,
  faScroll, faStar, faArrowRight, faPlus, faFilter, faDownload, faPrint,
  faEye, faEyeSlash, faLock, faEnvelope, faPhone, faCalendarDays,
} from '@fortawesome/free-solid-svg-icons';
import { faInstagram, faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import { statusTone } from '@/lib/constants';

export const ICONS = {
  faShieldHalved, faTriangleExclamation, faCircleCheck, faCircleInfo, faXmark,
  faRoadCircleExclamation, faRoad, faLightbulb, faTrafficLight, faSignsPost,
  faArrowsSplitUpAndLeft, faPersonWalking, faBan, faPersonWalkingArrowRight,
  faBolt, faHelmetSafety, faTree, faWater, faMapLocationDot, faBell,
  faChartLine, faUsers, faClipboardList, faScrewdriverWrench, faGear,
  faHouse, faFileLines, faLocationDot, faBookmark, faCircleQuestion,
  faUser, faRightFromBracket, faMagnifyingGlass, faBars, faChevronDown,
  faRobot, faRoute, faCamera, faClock, faFlag, faLayerGroup, faCity,
  faBuildingShield, faListCheck, faGaugeHigh, faDatabase, faPlug,
  faScroll, faStar, faArrowRight, faPlus, faFilter, faDownload, faPrint,
  faEye, faEyeSlash, faLock, faEnvelope, faPhone, faCalendarDays,
  faInstagram, faWhatsapp,
};

export function Icon({ name, className = '' }) {
  const icon = typeof name === 'string' ? ICONS[name] || faTriangleExclamation : name;
  return <FontAwesomeIcon icon={icon} className={className} aria-hidden="true" />;
}

/* ---------------- Toasts: every action gives visible feedback ---------------- */
const ToastContext = createContext({ toast: () => {} });
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const toast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((t) => [...t.slice(-4), { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 5200);
  }, []);
  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="pointer-events-none fixed bottom-5 right-5 z-[200] flex w-[min(92vw,380px)] flex-col gap-2" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast-in pointer-events-auto flex items-start gap-3 rounded-2xl border px-4 py-3.5 shadow-premium backdrop-blur ${
            t.type === 'error' ? 'border-crimson/60 bg-[#2a1212]/95 text-white'
            : t.type === 'warning' ? 'border-amberwarn/50 bg-[#2a2110]/95 text-white'
            : 'border-line bg-deep/95 text-white'}`}>
            <Icon name={t.type === 'error' ? faTriangleExclamation : t.type === 'warning' ? faCircleInfo : faCircleCheck}
              className={`mt-0.5 shrink-0 ${t.type === 'error' ? 'text-bright' : t.type === 'warning' ? 'text-amberwarn' : 'text-bright'}`} />
            <p className="text-sm font-medium leading-snug">{t.message}</p>
            <button type="button" aria-label="Dismiss notification" className="ml-auto shrink-0 text-muted hover:text-white"
              onClick={() => setToasts((x) => x.filter((y) => y.id !== t.id))}>
              <Icon name={faXmark} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

/* ---------------- Brand ---------------- */
export function Logo({ compact = false, light = true }) {
  return (
    <Link href="/" className="group flex items-center gap-3" aria-label="SafeRoute Karachi — home">
      <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-crimson shadow-crimson transition-transform duration-300 group-hover:-rotate-6">
        <Icon name={faShieldHalved} className="text-lg text-white" />
        <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-onyx bg-bright pulse-dot" />
      </span>
      {!compact && (
        <span className="whitespace-nowrap leading-none">
          <span className={`block font-display text-[17px] font-bold tracking-tight ${light ? 'text-white' : 'text-onyx'}`}>
            SafeRoute <span className="text-bright">Karachi</span>
          </span>
          <span className="mt-1 block font-heading text-[10px] font-bold uppercase tracking-[0.22em] text-muted">
            Report · Respond · Protect
          </span>
        </span>
      )}
    </Link>
  );
}

/* ---------------- Badges ---------------- */
const TONE_CLASSES = {
  crimson: 'border-crimson/50 bg-crimson/15 text-bright',
  active: 'border-white/25 bg-white/10 text-white',
  resolved: 'border-white/40 bg-white text-onyx',
  amber: 'border-amberwarn/50 bg-amberwarn/10 text-amberwarn',
  muted: 'border-line bg-deep text-muted',
};
export function StatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 font-heading text-[11px] font-bold ${TONE_CLASSES[statusTone(status)]}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}
export function PriorityBadge({ value }) {
  const tone = value === 'Critical' ? 'crimson' : value === 'High' ? 'amber' : value === 'Medium' ? 'active' : 'muted';
  return (
    <span className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-1 font-heading text-[11px] font-bold ${TONE_CLASSES[tone]}`}>
      {value}
    </span>
  );
}

/* ---------------- GSAP reveal ---------------- */
export function Reveal({ children, className = '', delay = 0, y = 36, as: Tag = 'div' }) {
  const ref = useRef(null);
  useEffect(() => {
    let ctx;
    let cancelled = false;
    (async () => {
      const gsap = (await import('gsap')).default;
      const { ScrollTrigger } = await import('gsap/ScrollTrigger');
      if (cancelled || !ref.current) return;
      gsap.registerPlugin(ScrollTrigger);
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      ctx = gsap.context(() => {
        if (reduced) return;
        gsap.fromTo(ref.current, { opacity: 0, y }, {
          opacity: 1, y: 0, duration: 0.9, delay, ease: 'power3.out',
          scrollTrigger: { trigger: ref.current, start: 'top 88%', once: true },
        });
      }, ref);
    })();
    return () => { cancelled = true; ctx?.revert(); };
  }, [delay, y]);
  return <Tag ref={ref} className={className}>{children}</Tag>;
}

export function CountUp({ value, suffix = '' }) {
  const ref = useRef(null);
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    if (value === null || value === undefined) { setDisplay('—'); return; }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) { setDisplay(value); return; }
    let raf; let started = false;
    const el = ref.current;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || started) return;
      started = true;
      const start = performance.now();
      const tick = (t) => {
        const p = Math.min(1, (t - start) / 1400);
        setDisplay(Math.round(value * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    if (el) observer.observe(el);
    return () => { observer.disconnect(); cancelAnimationFrame(raf); };
  }, [value]);
  return <span ref={ref}>{display}{suffix}</span>;
}

/* ---------------- Modal / Empty / Skeleton ---------------- */
export function Modal({ open, onClose, title, children, wide = false }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    if (open) document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[150] flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" aria-label="Close dialog" className="absolute inset-0 cursor-default" onClick={onClose} />
      <div className={`modal-in relative max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl border border-line bg-charcoal shadow-premium sm:rounded-3xl ${wide ? 'max-w-3xl' : 'max-w-lg'}`}>
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-charcoal/95 px-6 py-4 backdrop-blur">
          <h3 className="font-display text-lg font-bold text-white">{title}</h3>
          <button type="button" onClick={onClose} aria-label="Close" className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-muted transition hover:border-crimson hover:text-white">
            <Icon name={faXmark} />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

export function EmptyState({ icon = faCircleInfo, title, body, action }) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-dashed border-line bg-onyx/50 px-6 py-12 text-center">
      <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-crimson/10 text-xl text-bright">
        <Icon name={icon} />
      </span>
      <h4 className="font-display text-lg font-bold text-white">{title}</h4>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function SkeletonCards({ count = 4 }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Loading">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="skeleton h-32 rounded-3xl" />
      ))}
    </div>
  );
}

export async function apiFetch(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export function timeAgo(iso) {
  if (!iso) return '—';
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}
export function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}
