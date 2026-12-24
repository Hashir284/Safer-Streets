'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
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
  faChevronLeft, faChevronRight, faArrowLeft, faCheck, faArrowUpRightFromSquare,
  faSliders, faInbox, faCircleExclamation, faCrown, faLandmark,
} from '@fortawesome/free-solid-svg-icons';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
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
  faChevronLeft, faChevronRight, faArrowLeft, faCheck, faArrowUpRightFromSquare,
  faSliders, faInbox, faCircleExclamation, faCrown, faLandmark, faWhatsapp,
};

export function Icon({ name, className = '' }) {
  const icon = typeof name === 'string' ? ICONS[name] || faTriangleExclamation : name;
  return <FontAwesomeIcon icon={icon} className={className} aria-hidden="true" />;
}

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function useGsapIn(ref, active, { y = 18, scale = 0.985 } = {}) {
  useEffect(() => {
    if (!active || !ref.current || reducedMotion()) return undefined;
    let ctx; let cancelled = false;
    (async () => {
      const gsap = (await import('gsap')).default;
      if (cancelled || !ref.current) return;
      ctx = gsap.context(() => {
        gsap.fromTo(ref.current, { opacity: 0, y, scale },
          { opacity: 1, y: 0, scale: 1, duration: 0.42, ease: 'power3.out', clearProps: 'transform,opacity' });
      }, ref);
    })();
    return () => { cancelled = true; ctx?.revert(); };
  }, [active, ref, y, scale]);
}

/* ---------------- Buttons ---------------- */
const BTN_VARIANTS = { primary: 'btn-primary', secondary: 'btn-secondary', ghost: 'btn-ghost' };
export function Button({
  variant = 'primary', loading = false, icon, children, className = '',
  disabled, type = 'button', href, ...rest
}) {
  const cls = `${BTN_VARIANTS[variant] || BTN_VARIANTS.primary} disabled:cursor-not-allowed disabled:opacity-55 ${className}`;
  const inner = (<>
    {loading ? <span className="spinner" aria-hidden="true" /> : icon && <Icon name={icon} />}
    {children}
  </>);
  if (href && !disabled && !loading) return <Link href={href} className={cls} {...rest}>{inner}</Link>;
  return (
    <button type={type} disabled={disabled || loading} aria-busy={loading || undefined} className={cls} {...rest}>
      {inner}
    </button>
  );
}

/* ---------------- Toasts ---------------- */
const ToastContext = createContext({ toast: () => {} });
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const toast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((t) => [...t.slice(-4), { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 5200);
  }, []);
  const dismiss = (id) => setToasts((x) => x.filter((y) => y.id !== id));
  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="pointer-events-none fixed inset-x-4 bottom-4 z-[200] flex flex-col gap-2.5 sm:inset-x-auto sm:bottom-5 sm:right-5 sm:w-[min(92vw,384px)]"
        role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast-in pointer-events-auto relative flex items-start gap-3 overflow-hidden rounded-2xl border py-3.5 pl-4 pr-3 shadow-premium backdrop-blur ${
            t.type === 'error' ? 'border-crimson/60 bg-[#2a1212]/95 text-white'
            : t.type === 'warning' ? 'border-amberwarn/50 bg-[#2a2110]/95 text-white'
            : 'border-line bg-deep/95 text-white'}`}>
            <span aria-hidden="true" className={`absolute inset-y-0 left-0 w-1 ${t.type === 'warning' ? 'bg-amberwarn' : 'bg-crimson'}`} />
            <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
              t.type === 'warning' ? 'bg-amberwarn/15 text-amberwarn' : 'bg-crimson/15 text-bright'}`}>
              <Icon name={t.type === 'error' ? faTriangleExclamation : t.type === 'warning' ? faCircleInfo : faCircleCheck} />
            </span>
            <p className="min-w-0 flex-1 pt-1 text-sm font-medium leading-snug">{t.message}</p>
            <button type="button" aria-label="Dismiss notification"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted transition hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-crimson"
              onClick={() => dismiss(t.id)}>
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
    <Link href="/" className="group flex items-center gap-3 rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-crimson"
      aria-label="SafeRoute Karachi — home">
      <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-[16px] bg-gradient-to-br from-bright to-crimson shadow-crimson ring-1 ring-white/25 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105">
        <Icon name={faShieldHalved} className="text-lg text-white" />
        <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-onyx bg-bright pulse-dot" />
      </span>
      {!compact && (
        <span className="whitespace-nowrap leading-none">
          <span className={`block font-display text-[19px] font-bold tracking-tight ${light ? 'text-white' : 'text-onyx'}`}>
            SafeRoute <span className="text-bright">Karachi</span>
          </span>
          <span className="mt-1 block font-heading text-[9px] font-bold uppercase tracking-[0.16em] text-muted">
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
export function Badge({ tone = 'muted', dot = false, children, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 font-heading text-[11px] font-bold ${TONE_CLASSES[tone] || TONE_CLASSES.muted} ${className}`}>
      {dot && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-current" aria-hidden="true" />}
      {children}
    </span>
  );
}
export function StatusBadge({ status }) {
  return <Badge tone={statusTone(status)} dot>{status}</Badge>;
}
export function PriorityBadge({ value }) {
  const tone = value === 'Critical' ? 'crimson' : value === 'High' ? 'amber' : value === 'Medium' ? 'active' : 'muted';
  return <Badge tone={tone} dot={value === 'Critical'}>{value}</Badge>;
}

/* ---------------- Breadcrumb / Tabs / Pagination ---------------- */
export function Breadcrumb({ items = [], className = '' }) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex flex-wrap items-center gap-1.5 font-heading text-[11px] font-bold uppercase tracking-[0.16em]">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={`${item.label}-${i}`} className="flex items-center gap-1.5">
              {i > 0 && <Icon name={faChevronRight} className="text-[8px] text-crimson" />}
              {item.href && !last ? (
                <Link href={item.href} className="text-muted transition hover:text-white">{item.label}</Link>
              ) : (
                <span aria-current={last ? 'page' : undefined} className={last ? 'text-bright' : 'text-muted'}>{item.label}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function Tabs({ tabs, value, onChange, label = 'Tabs', className = '' }) {
  return (
    <div className={`flex flex-wrap gap-1.5 rounded-[28px] border border-line bg-charcoal p-1.5 sm:rounded-full ${className}`} role="tablist" aria-label={label}>
      {tabs.map((tab) => {
        const id = typeof tab === 'string' ? tab : tab.id;
        const text = typeof tab === 'string' ? tab : tab.label;
        const icon = typeof tab === 'string' ? null : tab.icon;
        const active = value === id;
        return (
          <button key={id} type="button" role="tab" aria-selected={active} onClick={() => onChange(id)}
            className={`flex min-h-10 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 py-2 font-heading text-[13px] font-bold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-crimson sm:flex-none ${
              active ? 'bg-crimson text-white shadow-crimson' : 'text-muted hover:bg-deep hover:text-white'}`}>
            {icon && <Icon name={icon} className={active ? 'text-white' : 'text-bright/80'} />}
            {text}
            {typeof tab === 'object' && tab.count !== undefined && (
              <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${active ? 'bg-white/20 text-white' : 'bg-deep text-muted'}`}>{tab.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function Pagination({ page, pages, onPage, total, perPage, label = 'items', className = '' }) {
  if (pages <= 1 && total === undefined) return null;
  const from = total === undefined ? null : (page - 1) * (perPage || 0) + 1;
  const to = total === undefined ? null : Math.min(total, page * (perPage || total));
  const windowPages = [];
  for (let p = Math.max(1, page - 2); p <= Math.min(pages, page + 2); p += 1) windowPages.push(p);
  const btn = 'flex h-10 min-w-10 items-center justify-center rounded-full border px-3 font-heading text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-crimson';
  return (
    <div className={`flex flex-wrap items-center justify-between gap-3 ${className}`}>
      <p className="text-xs text-muted" aria-live="polite">
        {total !== undefined && perPage
          ? <>Showing <b className="text-white">{total === 0 ? 0 : `${from}–${to}`}</b> of <b className="text-white">{total}</b> {label}</>
          : <>Page <b className="text-white">{page}</b> of <b className="text-white">{pages}</b></>}
      </p>
      <nav className="flex items-center gap-1.5" aria-label="Pagination">
        <button type="button" className={`${btn} border-line bg-charcoal text-muted hover:border-crimson hover:text-white`}
          disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Previous page">
          <Icon name={faChevronLeft} />
        </button>
        {windowPages.map((p) => (
          <button key={p} type="button" aria-label={`Page ${p}`} aria-current={p === page ? 'page' : undefined}
            onClick={() => onPage(p)}
            className={`${btn} ${p === page ? 'border-crimson bg-crimson text-white shadow-crimson' : 'border-line bg-charcoal text-muted hover:border-crimson hover:text-white'}`}>
            {p}
          </button>
        ))}
        <button type="button" className={`${btn} border-line bg-charcoal text-muted hover:border-crimson hover:text-white`}
          disabled={page >= pages} onClick={() => onPage(page + 1)} aria-label="Next page">
          <Icon name={faChevronRight} />
        </button>
      </nav>
    </div>
  );
}

/* ---------------- Dropdown ---------------- */
export function Dropdown({ label, icon, items = [], align = 'right', className = '', buttonClassName = '' }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const menuRef = useRef(null);
  useGsapIn(menuRef, open, { y: -6, scale: 0.98 });
  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (e) => { if (!wrapRef.current?.contains(e.target)) setOpen(false); };
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDoc); document.removeEventListener('keydown', onKey); };
  }, [open ]);
  return (
    <div ref={wrapRef} className={`relative ${className}`}>
      <button type="button" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((v) => !v)}
        className={buttonClassName || 'btn-secondary !py-2.5'}>
        {icon && <Icon name={icon} className="text-bright" />}{label}
        <Icon name={faChevronDown} className={`text-[10px] text-muted transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div ref={menuRef} role="menu"
          className={`absolute top-[calc(100%+10px)] z-[120] w-60 overflow-hidden rounded-3xl border border-line bg-charcoal p-2 shadow-premium ${align === 'right' ? 'right-0' : 'left-0'}`}>
          {items.map((item, i) => {
            const cls = `flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-left text-sm font-semibold transition hover:bg-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-crimson ${item.danger ? 'text-bright hover:bg-crimson/15' : 'text-soft'}`;
            const inner = (<>{item.icon && <Icon name={item.icon} className={`w-4 ${item.danger ? '' : 'text-bright/80'}`} />}{item.label}</>);
            return item.href ? (
              <Link key={i} href={item.href} role="menuitem" className={cls} onClick={() => setOpen(false)}>{inner}</Link>
            ) : (
              <button key={i} type="button" role="menuitem" className={cls}
                onClick={() => { setOpen(false); item.onClick?.(); }}>{inner}</button>
            );
          })}
        </div>
      )}
    </div>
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
      ctx = gsap.context(() => {
        if (reducedMotion()) return;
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
    if (value === null || value === undefined || Number.isNaN(Number(value))) { setDisplay('—'); return undefined; }
    const target = Number(value);
    if (reducedMotion()) { setDisplay(target); return undefined; }
    let raf; let started = false;
    const el = ref.current;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || started) return;
      started = true;
      const start = performance.now();
      const tick = (t) => {
        const p = Math.min(1, (t - start) / 1400);
        setDisplay(Math.round(target * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    if (el) observer.observe(el);
    return () => { observer.disconnect(); cancelAnimationFrame(raf); };
  }, [value]);
  const shown = typeof display === 'number' ? display.toLocaleString('en-PK') : display;
  return <span ref={ref}>{shown}{suffix}</span>;
}

/* ---------------- Modal / Drawer (portal at root) ---------------- */
function useOverlay(open, onClose, panelRef) {
  useEffect(() => {
    if (!open) return undefined;
    const previouslyFocused = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusables = () => panelRef.current
      ? [...panelRef.current.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')]
        .filter((el) => !el.disabled && el.offsetParent !== null)
      : [];
    const t = setTimeout(() => { focusables()[0]?.focus({ preventScroll: true }); }, 60);
    const onKey = (e) => {
      if (e.key === 'Escape') { onClose(); return; }
      if (e.key !== 'Tab') return;
      const els = focusables();
      if (!els.length) return;
      const first = els[0]; const last = els[els.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(t);
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, [open, onClose, panelRef]);
}

export function Modal({ open, onClose, title, children, wide = false, description }) {
  const panelRef = useRef(null);
  useOverlay(open, onClose, panelRef);
  useGsapIn(panelRef, open, { y: 26, scale: 0.99 });
  if (!open || typeof document === 'undefined') return null;
  return createPortal(
    <div className="fixed inset-0 z-[150] flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-6"
      role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" tabIndex={-1} aria-label="Close dialog" className="absolute inset-0 cursor-default" onClick={onClose} />
      <div ref={panelRef}
        className={`modal-in relative flex max-h-[94dvh] w-full flex-col overflow-hidden rounded-t-[28px] border border-line bg-charcoal shadow-premium sm:max-h-[92dvh] sm:rounded-[28px] ${wide ? 'max-w-3xl' : 'max-w-lg'}`}>
        <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-crimson via-bright to-crimson" />
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-line bg-charcoal/95 px-5 py-4 backdrop-blur sm:px-6">
          <div className="min-w-0">
            <h3 className="font-display text-lg font-bold leading-snug text-white">{title}</h3>
            {description && <p className="mt-0.5 text-xs leading-relaxed text-muted">{description}</p>}
          </div>
          <button type="button" onClick={onClose} aria-label="Close"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line text-muted transition hover:rotate-90 hover:border-crimson hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-crimson">
            <Icon name={faXmark} />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

export function Drawer({ open, onClose, title, children, side = 'right' }) {
  const panelRef = useRef(null);
  useOverlay(open, onClose, panelRef);
  useGsapIn(panelRef, open, { y: 0, scale: 1 });
  if (!open || typeof document === 'undefined') return null;
  return createPortal(
    <div className="fixed inset-0 z-[150]" role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" tabIndex={-1} aria-label="Close panel" className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <aside ref={panelRef}
        className={`modal-in absolute inset-y-0 flex w-[88vw] max-w-sm flex-col bg-charcoal shadow-premium ${side === 'right' ? 'right-0 border-l border-line' : 'left-0 border-r border-line'}`}>
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h3 className="font-display text-base font-bold text-white">{title}</h3>
          <button type="button" onClick={onClose} aria-label="Close"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-muted transition hover:border-crimson hover:text-white">
            <Icon name={faXmark} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-5">{children}</div>
      </aside>
    </div>,
    document.body,
  );
}

export function ConfirmDialog({
  open, onClose, onConfirm, title, body, confirmLabel = 'Confirm',
  cancelLabel = 'Cancel', busy = false, danger = false,
}) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <div className="text-center">
        <span className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full text-xl text-white ${danger ? 'bg-crimson shadow-crimson' : 'border border-line bg-deep'}`}>
          <Icon name={danger ? faTriangleExclamation : faCircleQuestion} className={danger ? '' : 'text-bright'} />
        </span>
        <p className="mt-4 text-sm leading-relaxed text-muted">{body}</p>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button type="button" className="btn-secondary !py-3.5" onClick={onClose} disabled={busy}>{cancelLabel}</button>
          <button type="button" className="btn-primary !py-3.5" onClick={onConfirm} disabled={busy}>
            {busy ? <><span className="spinner" /> Working…</> : confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}

/* ---------------- Empty / Error / Skeleton ---------------- */
export function EmptyState({ icon = faCircleInfo, title, body, action, className = '' }) {
  return (
    <div className={`relative flex flex-col items-center overflow-hidden rounded-3xl border border-dashed border-line bg-onyx/50 px-6 py-12 text-center ${className}`}>
      <div className="grid-pattern pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
      <span className="relative mb-5 flex h-[72px] w-[72px] items-center justify-center rounded-[22px] border border-crimson/45 bg-gradient-to-br from-crimson/30 to-crimson/5 text-3xl text-bright shadow-crimson">
        <Icon name={icon} />
      </span>
      <h4 className="relative font-display text-[22px] font-bold tracking-tight text-white">{title}</h4>
      {body && <p className="relative mt-2.5 max-w-md text-[15px] leading-relaxed text-[#c9c9cf]">{body}</p>}
      {action && <div className="relative mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ title = 'Something went wrong', body, onRetry, className = '' }) {
  return (
    <div role="alert" className={`flex flex-col items-center rounded-3xl border border-crimson/45 bg-crimson/8 px-6 py-10 text-center ${className}`}>
      <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-crimson text-xl text-white shadow-crimson">
        <Icon name={faCircleExclamation} />
      </span>
      <h4 className="font-display text-lg font-bold text-white">{title}</h4>
      {body && <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">{body}</p>}
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-primary mt-5 !py-2.5">
          <Icon name="faArrowRight" /> Try again
        </button>
      )}
    </div>
  );
}

export function Skeleton({ className = 'h-6 w-full' }) {
  return <div className={`skeleton rounded-2xl ${className}`} aria-hidden="true" />;
}

export function SkeletonCards({ count = 4 }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" role="status" aria-label="Loading content">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card space-y-3 p-5" aria-hidden="true">
          <div className="flex items-center justify-between">
            <div className="skeleton h-11 w-11 rounded-2xl" />
            <div className="skeleton h-8 w-16 rounded-xl" />
          </div>
          <div className="skeleton h-3.5 w-2/3 rounded-full" />
          <div className="skeleton h-3 w-1/2 rounded-full" />
        </div>
      ))}
      <span className="sr-only">Loading…</span>
    </div>
  );
}

export function ProgressBar({ value = 0, label, className = '' }) {
  const pct = Math.max(0, Math.min(100, Number(value) || 0));
  return (
    <div className={className}>
      {label && (
        <div className="mb-2 flex justify-between font-heading text-xs font-bold text-muted">
          <span>{label}</span><span className="text-white">{pct}%</span>
        </div>
      )}
      <div className="h-2.5 overflow-hidden rounded-full bg-onyx" role="progressbar"
        aria-valuenow={pct} aria-valuemin="0" aria-valuemax="100" aria-label={label || 'Progress'}>
        <div className="h-full rounded-full bg-gradient-to-r from-crimson to-bright transition-all duration-700" style={{ width: `${pct}%` }} />
      </div>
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
