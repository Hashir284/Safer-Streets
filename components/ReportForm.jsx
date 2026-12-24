'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { CATEGORIES, AREAS, SEVERITIES } from '@/lib/constants';
import { Icon, Modal, StatusBadge, apiFetch, useToast } from './ui';

const SafetyMap = dynamic(() => import('./SafetyMap'), { ssr: false });

const STEPS = ['Hazard', 'Location', 'Evidence', 'Review'];
const STEP_META = [
  { icon: 'faTriangleExclamation', title: 'What is the hazard?', body: 'Pick a category, name it clearly and describe who it endangers.' },
  { icon: 'faMapLocationDot', title: 'Where exactly is it?', body: 'Pin the spot so the field team reaches the right place first time.' },
  { icon: 'faCamera', title: 'Show the evidence', body: 'Clear photos help the authority verify and prioritise faster.' },
  { icon: 'faListCheck', title: 'Review & submit', body: 'Check every detail — you get a unique report ID on submit.' },
];

export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export async function uploadEvidence(file, toast) {
  if (file.size > 4 * 1024 * 1024) throw new Error(`"${file.name}" is over 4 MB. Please choose a smaller photo.`);
  const dataUrl = await fileToDataUrl(file);
  const data = await apiFetch('/api/upload', {
    method: 'POST',
    body: JSON.stringify({ dataUrl, name: file.name }),
  });
  if (data.mode === 'local-preview') toast(data.message, 'warning');
  return { kind: file.type.startsWith('video') ? 'video' : 'photo', url: data.url, name: file.name };
}

export default function ReportForm({ initialPin = null }) {
  const router = useRouter();
  const { toast } = useToast();
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [aiBusy, setAiBusy] = useState(false);
  const [ai, setAi] = useState(null);
  const [duplicates, setDuplicates] = useState([]);
  const [confirm, setConfirm] = useState(null);
  const fileRef = useRef(null);
  const [form, setForm] = useState({
    title: '', category: '', description: '', area: 'Clifton', street: '', landmark: '',
    lat: initialPin?.lat || 24.8138, lng: initialPin?.lng || 67.03,
    severity: 'Medium', observedAt: new Date().toISOString().slice(0, 10), videoUrl: '',
  });
  const [evidence, setEvidence] = useState([]);
  const [dragging, setDragging] = useState(false);
  const bodyRef = useRef(null);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const category = useMemo(() => CATEGORIES.find((c) => c.slug === form.category), [form.category]);

  useEffect(() => {
    if (!bodyRef.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let ctx; let cancelled = false;
    (async () => {
      const gsap = (await import('gsap')).default;
      if (cancelled || !bodyRef.current) return;
      ctx = gsap.context(() => {
        gsap.fromTo(bodyRef.current, { opacity: 0, x: 24 },
          { opacity: 1, x: 0, duration: 0.5, ease: 'power3.out', clearProps: 'transform,opacity' });
      }, bodyRef);
    })();
    return () => { cancelled = true; ctx?.revert(); };
  }, [step]);

  useEffect(() => {
    if (!form.category) return;
    const t = setTimeout(async () => {
      try {
        const data = await apiFetch('/api/reports', {
          method: 'POST',
          body: JSON.stringify({ checkDuplicate: true, category: form.category, lat: form.lat, lng: form.lng }),
        });
        setDuplicates(data.duplicates || []);
      } catch { setDuplicates([]); }
    }, 500);
    return () => clearTimeout(t);
  }, [form.category, form.lat, form.lng]);

  const validateStep = () => {
    if (step === 0) {
      if (!form.category) return 'Choose a hazard category to continue.';
      if (form.title.trim().length < 6) return 'Give the hazard a clear title (at least 6 characters).';
      if (form.description.trim().length < 20) return 'Describe the hazard in at least 20 characters.';
    }
    if (step === 1) {
      if (!form.area) return 'Select the area.';
      if (!form.street.trim()) return 'Add the street or road name.';
    }
    return null;
  };

  const next = () => {
    const err = validateStep();
    if (err) { toast(err, 'error'); return; }
    setStep((s) => Math.min(3, s + 1));
  };

  const askAi = async () => {
    if (form.description.trim().length < 10 && form.title.trim().length < 6) {
      toast('Write a title and short description first, then ask AI.', 'error');
      return;
    }
    setAiBusy(true);
    try {
      const data = await apiFetch('/api/ai/analyze', {
        method: 'POST',
        body: JSON.stringify({
          title: form.title, description: form.description,
          imageUrl: evidence.find((e) => e.url.startsWith('https://'))?.url || null,
        }),
      });
      setAi(data.analysis);
      toast(data.analysis.configured ? 'AI analysis ready — review the suggestion below.' : 'Basic keyword suggestion ready (AI key not configured).', data.analysis.configured ? 'success' : 'warning');
    } catch (err) {
      toast(err.message, 'error');
    } finally { setAiBusy(false); }
  };

  const onFiles = async (files) => {
    const list = [...files].slice(0, 6 - evidence.length);
    if (!list.length) { toast('You can attach up to 6 evidence files.', 'warning'); return; }
    setBusy(true);
    try {
      const uploaded = [];
      for (const file of list) uploaded.push(await uploadEvidence(file, toast));
      setEvidence((e) => [...e, ...uploaded]);
      toast(`${uploaded.length} evidence file${uploaded.length > 1 ? 's' : ''} attached with preview.`);
    } catch (err) {
      toast(err.message, 'error');
    } finally { setBusy(false); }
  };

  const submit = async () => {
    setBusy(true);
    try {
      const data = await apiFetch('/api/reports', {
        method: 'POST',
        body: JSON.stringify({ ...form, evidence }),
      });
      setConfirm(data.report);
      toast(data.message);
    } catch (err) {
      toast(err.message, 'error');
    } finally { setBusy(false); }
  };

  return (
    <div className="card overflow-hidden">
      <div className="relative overflow-hidden border-b border-line bg-deep/60 px-5 py-5 sm:px-7">
        <div className="crimson-glow pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative flex flex-wrap items-center gap-2" role="list" aria-label="Report steps">
          {STEPS.map((label, i) => (
            <div key={label} className="flex items-center gap-2" role="listitem">
              <button type="button" onClick={() => i < step && setStep(i)}
                className={`flex items-center gap-2.5 rounded-full border px-3.5 py-2 font-heading text-xs font-bold transition ${
                  i === step ? 'border-crimson bg-crimson text-white'
                  : i < step ? 'border-white/30 bg-white/10 text-white'
                  : 'border-line bg-charcoal text-muted'}`}>
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-black/25 text-[10px]">
                  {i < step ? <Icon name="faCheck" /> : i + 1}
                </span>
                {label}
              </button>
              {i < STEPS.length - 1 && <span className="hidden h-px w-5 bg-line sm:block" />}
            </div>
          ))}
        </div>
        <div className="relative mt-4 h-1.5 overflow-hidden rounded-full bg-onyx" role="progressbar"
          aria-valuenow={step + 1} aria-valuemin="1" aria-valuemax={STEPS.length} aria-label="Report progress">
          <div className="h-full rounded-full bg-gradient-to-r from-crimson to-bright transition-all duration-500" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
        </div>
        <div className="relative mt-5 flex items-start gap-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-crimson text-white shadow-crimson">
            <Icon name={STEP_META[step].icon} />
          </span>
          <div>
            <h3 className="font-display text-lg font-bold leading-tight text-white">{STEP_META[step].title}</h3>
            <p className="mt-0.5 text-sm text-muted">{STEP_META[step].body}</p>
          </div>
          <span className="ml-auto hidden shrink-0 font-display text-sm font-bold text-muted sm:block">
            <span className="text-bright">{step + 1}</span> / {STEPS.length}
          </span>
        </div>
      </div>

      <div ref={bodyRef} className="px-5 py-6 sm:px-7">
        {step === 0 && (
          <div className="space-y-6">
            <div>
              <span className="label">Hazard category *</span>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
                {CATEGORIES.map((c) => (
                  <button key={c.slug} type="button" onClick={() => set('category', c.slug)} aria-pressed={form.category === c.slug}
                    className={`min-h-[76px] rounded-2xl border p-3.5 text-left transition hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-crimson ${
                      form.category === c.slug ? 'border-crimson bg-crimson/15 shadow-crimson' : 'border-line bg-onyx hover:border-muted'}`}>
                    <span className="flex items-start justify-between">
                      <Icon name={c.icon} className={`text-lg ${form.category === c.slug ? 'text-bright' : 'text-muted'}`} />
                      {form.category === c.slug && (
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-crimson text-[9px] text-white"><Icon name="faCheck" /></span>
                      )}
                    </span>
                    <span className="mt-2 block font-heading text-xs font-bold leading-tight text-white">{c.name}</span>
                  </button>
                ))}
              </div>
              {category && <p className="mt-3 text-sm text-muted">{category.description}</p>}
            </div>
            <div>
              <label className="label" htmlFor="report-title">Hazard title *</label>
              <input id="report-title" className="input" value={form.title} onChange={(e) => set('title', e.target.value)}
                placeholder="e.g. Deep pothole near Boat Basin turn" maxLength={140} />
              <p className="mt-1.5 text-right text-xs text-muted">{form.title.length}/140</p>
            </div>
            <div>
              <label className="label" htmlFor="report-desc">Description *</label>
              <textarea id="report-desc" className="input min-h-[120px]" value={form.description}
                onChange={(e) => set('description', e.target.value)} maxLength={2000}
                placeholder="What is the hazard, how long has it existed, and who does it endanger? Include anything that helps the field team find and fix it." />
              <p className="mt-1.5 text-right text-xs text-muted">{form.description.length}/2000</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <span className="label" id="report-severity-label">Severity suggestion</span>
                <div className="grid grid-cols-4 gap-1.5 rounded-2xl border border-line bg-onyx p-1.5" role="group" aria-labelledby="report-severity-label">
                  {SEVERITIES.map((sev) => (
                    <button key={sev} type="button" aria-pressed={form.severity === sev} onClick={() => set('severity', sev)}
                      className={`min-h-11 rounded-xl px-1 font-heading text-xs font-bold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-crimson ${
                        form.severity === sev
                          ? sev === 'Critical' ? 'bg-crimson text-white shadow-crimson' : sev === 'High' ? 'bg-amberwarn text-onyx' : 'bg-white text-onyx'
                          : 'text-muted hover:bg-deep hover:text-white'}`}>
                      {sev}
                    </button>
                  ))}
                </div>
                <p className="mt-1.5 text-xs text-muted">Your suggestion — the authority sets final priority.</p>
              </div>
              <div>
                <label className="label" htmlFor="report-date">Observation date</label>
                <input id="report-date" type="date" className="input" value={form.observedAt} onChange={(e) => set('observedAt', e.target.value)} />
              </div>
            </div>
            <div className="rounded-3xl border border-crimson/35 bg-crimson/5 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="flex items-center gap-2 font-display font-bold text-white">
                    <Icon name="faRobot" className="text-bright" /> AI Hazard Intelligence
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    Get a category + severity suggestion and description help. AI never closes complaints or certifies safety.
                  </p>
                </div>
                <button type="button" onClick={askAi} disabled={aiBusy} className="btn-secondary !py-2.5">
                  {aiBusy ? <><span className="spinner" /> Analysing…</> : <><Icon name="faRobot" className="text-bright" /> Analyse with AI</>}
                </button>
              </div>
              {ai && (
                <div className="mt-4 rounded-2xl border border-line bg-onyx p-4 text-sm">
                  <p className="font-heading text-[11px] font-bold uppercase tracking-wider text-bright">{ai.label}</p>
                  <p className="mt-2 text-soft">
                    Suggested: <b className="text-white">{ai.categoryName}</b> · Severity <b className="text-white">{ai.severity}</b>
                    {ai.confidence !== null && ai.confidence !== undefined && <> · Confidence {Math.round(ai.confidence * 100)}%</>}
                  </p>
                  <p className="mt-1.5 leading-relaxed text-muted">{ai.summary}</p>
                  {ai.descriptionHelp && <p className="mt-1.5 text-muted">{ai.descriptionHelp}</p>}
                  {ai.similar?.length > 0 && (
                    <p className="mt-2 text-xs text-muted">Similar reports: {ai.similar.map((s) => `${s.reportId} (${s.area})`).join(', ')}</p>
                  )}
                  <button type="button" className="btn-primary mt-3 !px-4 !py-2 !text-xs"
                    onClick={() => { set('category', ai.category); set('severity', ai.severity); toast('AI suggestion applied — you can still edit everything.'); }}>
                    Apply suggestion
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-5">
            <p className="text-sm leading-relaxed text-muted">
              Tap the map to pin the exact hazard location, or use <b className="text-white">My Location</b> for GPS.
              Accurate pins help field teams reach the right spot first time.
            </p>
            <SafetyMap reports={duplicates} height="380px" pin={{ lat: form.lat, lng: form.lng }}
              onPin={({ lat, lng }) => { set('lat', lat); set('lng', lng); toast(`Location pinned at ${lat}, ${lng}.`); }} />
            <p className="font-heading text-xs font-bold text-muted">
              Pinned: <span className="text-white">{form.lat}, {form.lng}</span>
            </p>
            {duplicates.length > 0 && (
              <div className="rounded-3xl border border-amberwarn/50 bg-amberwarn/10 p-5" role="alert">
                <h4 className="flex items-center gap-2 font-display font-bold text-amberwarn">
                  <Icon name="faTriangleExclamation" /> Possible duplicate nearby
                </h4>
                <p className="mt-1.5 text-sm text-soft">
                  {duplicates.length} open report{duplicates.length > 1 ? 's' : ''} of the same category within 350 m.
                  If this is the same hazard, tracking the existing report helps authorities prioritise it.
                </p>
                <ul className="mt-3 space-y-2">
                  {duplicates.map((d) => (
                    <li key={d._id} className="flex flex-wrap items-center gap-2 text-sm text-muted">
                      <b className="text-white">{d.reportId}</b> {d.title} <StatusBadge status={d.status} />
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-xs text-muted">You can still submit if this is a different hazard.</p>
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="label" htmlFor="report-area">Area *</label>
                <select id="report-area" className="input" value={form.area} onChange={(e) => {
                  set('area', e.target.value);
                  const area = AREAS.find((a) => a.name === e.target.value);
                  if (area) { set('lat', area.lat); set('lng', area.lng); }
                }}>
                  {AREAS.map((a) => <option key={a.name}>{a.name}</option>)}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="report-street">Street / road *</label>
                <input id="report-street" className="input" value={form.street} onChange={(e) => set('street', e.target.value)} placeholder="e.g. Boat Basin Road" />
              </div>
              <div>
                <label className="label" htmlFor="report-landmark">Landmark</label>
                <input id="report-landmark" className="input" value={form.landmark} onChange={(e) => set('landmark', e.target.value)} placeholder="e.g. Near food street" />
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <button type="button" onClick={() => fileRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => { e.preventDefault(); setDragging(false); onFiles(e.dataTransfer.files); }}
              aria-label="Add photo evidence — click to browse or drop files here"
              className={`flex w-full flex-col items-center rounded-3xl border-2 border-dashed px-6 py-12 text-center transition ${dragging ? 'border-crimson bg-crimson/10' : 'border-line bg-onyx hover:border-crimson'}`}>
              <span className="flex h-16 w-16 items-center justify-center rounded-3xl bg-crimson/12 text-2xl text-bright">
                <Icon name="faCamera" />
              </span>
              <span className="mt-4 font-display text-lg font-bold text-white">Add photo evidence</span>
              <span className="mt-1.5 max-w-md text-sm text-muted">
                Clear photos help authorities verify faster. Drag &amp; drop or tap to browse — JPG/PNG/WebP or MP4/WebM, up to 4 MB each, max 6 files ({evidence.length}/6 attached).
              </span>
              <span className="btn-primary mt-5 !py-2.5">{busy ? <><span className="spinner" /> Uploading…</> : 'Choose files'}</span>
            </button>
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,video/mp4,video/webm" multiple className="hidden"
              aria-label="Upload hazard evidence" onChange={(e) => { onFiles(e.target.files); e.target.value = ''; }} />
            {evidence.length > 0 && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {evidence.map((e, i) => (
                  <figure key={i} className="group relative overflow-hidden rounded-2xl border border-line">
                    {e.kind === 'video'
                      ? <video src={e.url} className="h-32 w-full object-cover" muted />
                      // eslint-disable-next-line @next/next/no-img-element
                      : <img src={e.url} alt={e.name} className="h-32 w-full object-cover" />}
                    <figcaption className="absolute inset-x-0 bottom-0 truncate bg-black/70 px-3 py-1.5 text-[11px] text-white">{e.name}</figcaption>
                    <button type="button" aria-label={`Remove ${e.name}`}
                      onClick={() => { setEvidence((x) => x.filter((_, j) => j !== i)); toast('Evidence removed.'); }}
                      className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-white transition hover:bg-crimson">
                      <Icon name="faXmark" />
                    </button>
                  </figure>
                ))}
              </div>
            )}
            <div>
              <label className="label" htmlFor="report-video">Optional video link (https)</label>
              <input id="report-video" className="input" value={form.videoUrl} onChange={(e) => set('videoUrl', e.target.value)}
                placeholder="https://… (optional)" inputMode="url" />
            </div>
            <p className="text-xs leading-relaxed text-muted">
              Evidence is stored with your report for authority and field-team inspection. Do not upload photos
              containing private documents or number plates you do not want shared with response teams.
            </p>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <h3 className="font-display text-xl font-bold text-white">Review before submitting</h3>
            <dl className="grid gap-3 sm:grid-cols-2">
              {[
                ['Title', form.title, 0], ['Category', category?.name || '—', 0],
                ['Area', form.area, 1], ['Street', form.street || '—', 1],
                ['Landmark', form.landmark || '—', 1], ['Pinned location', `${form.lat}, ${form.lng}`, 1],
                ['Severity suggestion', form.severity, 0], ['Observed', form.observedAt, 0],
                ['Evidence files', String(evidence.length), 2],
              ].map(([k, v, editStep]) => (
                <div key={k} className="flex items-start justify-between gap-3 rounded-2xl border border-line bg-onyx px-4 py-3.5">
                  <div className="min-w-0">
                    <dt className="font-heading text-[11px] font-bold uppercase tracking-wider text-muted">{k}</dt>
                    <dd className="mt-1 truncate text-sm font-semibold text-white">{v}</dd>
                  </div>
                  <button type="button" onClick={() => setStep(editStep)} aria-label={`Edit ${k}`}
                    className="shrink-0 rounded-full border border-line px-3 py-1 font-heading text-[10px] font-bold text-muted transition hover:border-crimson hover:text-white">
                    Edit
                  </button>
                </div>
              ))}
            </dl>
            {evidence.length > 0 && (
              <div className="flex gap-2.5 overflow-x-auto pb-1" aria-label="Attached evidence preview">
                {evidence.map((e, i) => (e.kind === 'video'
                  ? <video key={i} src={e.url} className="h-16 w-20 shrink-0 rounded-2xl border border-line object-cover" muted />
                  // eslint-disable-next-line @next/next/no-img-element
                  : <img key={i} src={e.url} alt={e.name} className="h-16 w-20 shrink-0 rounded-2xl border border-line object-cover" />))}
              </div>
            )}
            <div className="rounded-2xl border border-line bg-onyx px-4 py-3.5">
              <p className="font-heading text-[11px] font-bold uppercase tracking-wider text-muted">Description</p>
              <p className="mt-1.5 text-sm leading-relaxed text-soft">{form.description}</p>
            </div>
            {duplicates.length > 0 && (
              <p className="rounded-2xl border border-amberwarn/50 bg-amberwarn/10 px-4 py-3 text-sm text-soft">
                <Icon name="faTriangleExclamation" className="mr-2 text-amberwarn" />
                {duplicates.length} similar open report(s) nearby — authorities may mark this as a duplicate and link it to the original.
              </p>
            )}
            <p className="text-xs leading-relaxed text-muted">
              By submitting, you confirm this hazard exists at the pinned location. You will receive a unique
              report ID and can track every status change in My Reports.
            </p>
          </div>
        )}

        <div className="sticky bottom-0 -mx-5 mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line bg-charcoal/95 px-5 py-4 backdrop-blur sm:-mx-7 sm:px-7">
          <button type="button" className="btn-ghost" disabled={step === 0 || busy} onClick={() => setStep((s) => Math.max(0, s - 1))}>
            ← Previous
          </button>
          {step < 3 ? (
            <button type="button" className="btn-primary" onClick={next} disabled={busy}>
              Continue <Icon name="faArrowRight" />
            </button>
          ) : (
            <button type="button" className="btn-primary !px-8" onClick={submit} disabled={busy}>
              {busy ? <><span className="spinner" /> Submitting report…</> : <><Icon name="faShieldHalved" /> Submit Hazard Report</>}
            </button>
          )}
        </div>
      </div>

      <Modal open={Boolean(confirm)} onClose={() => router.push('/citizen/my-reports')} title="Report submitted">
        {confirm && (
          <div className="text-center">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-crimson text-2xl text-white shadow-crimson">
              <Icon name="faCircleCheck" />
            </span>
            <h4 className="mt-5 font-display text-2xl font-bold text-white">{confirm.reportId}</h4>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              “{confirm.title}” is now <b className="text-white">Submitted</b>. The municipal authority has been
              notified and you will get in-app updates at every step — review, verification, assignment,
              field work and verified resolution.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button type="button" className="btn-primary" onClick={() => router.push('/citizen/my-reports')}>Track My Reports</button>
              <button type="button" className="btn-secondary" onClick={() => router.push('/citizen/safety-map')}>View Safety Map</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
