'use client';

import { useCallback, useEffect, useState } from 'react';
import { CATEGORIES, STATUSES, PRIORITIES, categoryName } from '@/lib/constants';
import {
  Icon, Modal, StatusBadge, PriorityBadge, EmptyState, Pagination, ProgressBar,
  apiFetch, useToast, formatDate, timeAgo,
} from './ui';
import { uploadEvidence } from './ReportForm';

function ActionButton({ action, label, icon, primary = false, extra = {}, busy, onAct }) {
  return (
    <button type="button" disabled={Boolean(busy)} onClick={() => onAct(action, extra)} aria-busy={busy === action}
      className={`${primary ? 'btn-primary' : 'btn-secondary'} !px-4 !py-2.5 !text-xs disabled:cursor-not-allowed disabled:opacity-55`}>
      {busy === action ? <span className="spinner" /> : icon && <Icon name={icon} />}
      {label}
    </button>
  );
}

export function ReportDetail({ report, user, teams = [], onClose, onChanged }) {
  const { toast } = useToast();
  const [detail, setDetail] = useState(null);
  const [history, setHistory] = useState([]);
  const [note, setNote] = useState('');
  const [teamId, setTeamId] = useState('');
  const [priority, setPriority] = useState(report?.priority || 'Medium');
  const [targetDate, setTargetDate] = useState('');
  const [progress, setProgress] = useState(report?.progress || 0);
  const [duplicateOf, setDuplicateOf] = useState('');
  const [proof, setProof] = useState([]);
  const [before, setBefore] = useState([]);
  const [busy, setBusy] = useState('');

  const load = useCallback(async () => {
    if (!report) return;
    try {
      const data = await apiFetch(`/api/reports/${report._id}`);
      setDetail(data.report);
      setHistory(data.history);
      setPriority(data.report.priority);
      setProgress(data.report.progress || 0);
    } catch (err) { toast(err.message, 'error'); }
  }, [report, toast]);

  useEffect(() => { load(); }, [load]);
  if (!report) return null;
  const r = detail || report;
  const isAuthority = user && ['authority', 'admin'].includes(user.role);
  const isField = user?.role === 'field-team' && r.assignedTeamId === user.teamId;
  const isReporter = user && r.reporterId === user._id;

  const act = async (action, extra = {}) => {
    setBusy(action);
    try {
      const data = await apiFetch(`/api/reports/${r._id}/action`, {
        method: 'POST',
        body: JSON.stringify({ action, note, ...extra }),
      });
      toast(data.message);
      setNote('');
      await load();
      onChanged?.();
    } catch (err) {
      toast(err.message, 'error');
    } finally { setBusy(''); }
  };

  const onProof = async (files, setter) => {
    try {
      const uploaded = [];
      for (const file of [...files].slice(0, 4)) uploaded.push(await uploadEvidence(file, toast));
      setter((x) => [...x, ...uploaded]);
      toast(`${uploaded.length} photo(s) attached.`);
    } catch (err) { toast(err.message, 'error'); }
  };

  const AB = (props) => <ActionButton {...props} busy={busy} onAct={act} />;

  return (
    <Modal open={Boolean(report)} onClose={onClose} title={`${r.reportId} — Hazard Report`} wide
      description={detail ? undefined : 'Loading the full record…'}>
      <div className="space-y-6">
        <div className="relative -mx-1 overflow-hidden rounded-3xl border border-line bg-onyx/70 p-5">
          <div className="crimson-glow pointer-events-none absolute inset-0" aria-hidden="true" />
          <div className="relative flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h4 className="font-display text-xl font-bold leading-snug text-white">{r.title}</h4>
            <p className="mt-1.5 text-sm text-muted">
              {categoryName(r.category)} · {r.area}{r.street ? ` · ${r.street}` : ''}{r.landmark ? ` · ${r.landmark}` : ''}
            </p>
            <p className="mt-1 text-xs text-muted">
              Reported by {r.reporterName || 'Citizen'} · {formatDate(r.createdAt)} ({timeAgo(r.createdAt)})
              {r.teamName ? ` · Team: ${r.teamName}` : ''}
              {r.targetDate ? ` · Target: ${formatDate(r.targetDate)}` : ''}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <StatusBadge status={r.status} />
            <PriorityBadge value={r.priority} />
            <span className="rounded-full border border-line bg-deep px-2.5 py-1 font-heading text-[11px] font-bold text-muted">
              Severity {r.severity}
            </span>
          </div>
          </div>
          <dl className="relative mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[['Area', r.area || '—'], ['Street', r.street || '—'], ['Reported', formatDate(r.createdAt)],
              ['Target', r.targetDate ? formatDate(r.targetDate) : 'Not set']].map(([k, v]) => (
              <div key={k} className="rounded-2xl border border-line bg-charcoal/80 px-3.5 py-3">
                <dt className="font-heading text-[10px] font-bold uppercase tracking-[0.16em] text-muted">{k}</dt>
                <dd className="mt-1 truncate text-sm font-semibold text-white">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <p className="rounded-2xl border border-line bg-onyx px-4 py-3.5 text-sm leading-relaxed text-soft">{r.description}</p>
        {r.rejectionReason && (
          <p className="rounded-2xl border border-crimson/50 bg-crimson/10 px-4 py-3 text-sm text-soft">
            <b className="text-bright">Rejection reason:</b> {r.rejectionReason}
          </p>
        )}
        {r.duplicateOf && <p className="text-sm text-muted">Marked duplicate of <b className="text-white">{r.duplicateOf}</b>.</p>}

        {(r.evidence?.length > 0 || r.completionEvidence?.length > 0) && (
          <div>
            <h5 className="label">Evidence</h5>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[...(r.evidence || []), ...(r.completionEvidence || [])].map((e, i) => (
                <figure key={i} className="group overflow-hidden rounded-2xl border border-line transition hover:border-crimson/60">
                  {e.kind === 'video'
                    ? <video src={e.url} className="h-28 w-full object-cover" controls />
                    // eslint-disable-next-line @next/next/no-img-element
                    : <img src={e.url} alt={e.name || 'Hazard evidence'} className="h-28 w-full object-cover transition duration-500 group-hover:scale-105" loading="lazy" />}
                  <figcaption className="truncate bg-deep px-2.5 py-1.5 text-[11px] text-muted">{e.kind} · {e.name}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        )}

        {(r.progress > 0 || r.status === 'In Progress') && (
          <ProgressBar value={r.progress || 0} label="FIELD PROGRESS" />
        )}

        {user && (isAuthority || isField || isReporter) && (
          <section className="rounded-3xl border border-line bg-onyx/70 p-5" aria-label="Report actions">
            <h5 className="font-display font-bold text-white">Workflow Actions</h5>
            <label className="label mt-4" htmlFor="action-note">Note / reason (required for reject, duplicate, reassignment)</label>
            <textarea id="action-note" className="input min-h-[76px]" value={note} onChange={(e) => setNote(e.target.value)}
              placeholder="Add inspection notes, rejection reason, progress update…" />

            {isAuthority && (
              <div className="mt-5 space-y-5">
                <div className="flex flex-wrap gap-2.5">
                  {r.status === 'Submitted' && <ActionButton busy={busy} onAct={act} action="under-review" label="Take Under Review" icon="faEye" />}
                  {['Submitted', 'Under Review', 'Reopened'].includes(r.status) && <ActionButton busy={busy} onAct={act} action="verify" label="Verify Report" icon="faCircleCheck" primary />}
                  {!['Resolved', 'Rejected'].includes(r.status) && <ActionButton busy={busy} onAct={act} action="hold" label="On Hold" icon="faClock" />}
                  {['Awaiting Verification', 'Work Completed'].includes(r.status) && (
                    <ActionButton busy={busy} onAct={act} action="approve-resolution" label="Approve Verified Resolution" icon="faShieldHalved" primary />
                  )}
                  {['Resolved', 'Awaiting Verification'].includes(r.status) && <ActionButton busy={busy} onAct={act} action="reopen" label="Reopen" icon="faTriangleExclamation" />}
                  {!['Resolved', 'Rejected', 'Duplicate'].includes(r.status) && <ActionButton busy={busy} onAct={act} action="reject" label="Reject with Reason" icon="faBan" />}
                  <ActionButton busy={busy} onAct={act} action="note" label="Add Internal Note" icon="faFileLines" />
                </div>
                <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
                  <div>
                    <label className="label" htmlFor="dup-of">Mark duplicate of (report ID)</label>
                    <input id="dup-of" className="input" value={duplicateOf} onChange={(e) => setDuplicateOf(e.target.value)} placeholder="SRK-2026-1001" />
                  </div>
                  <button type="button" disabled={Boolean(busy)} className="btn-secondary !py-3"
                    onClick={() => act('duplicate', { duplicateOf })}>
                    {busy === 'duplicate' ? <span className="spinner" /> : <Icon name="faLayerGroup" />} Mark Duplicate
                  </button>
                </div>
                <div className="grid gap-3 border-t border-line pt-5 sm:grid-cols-3">
                  <div>
                    <label className="label" htmlFor="assign-team">Assign field team</label>
                    <select id="assign-team" className="input" value={teamId} onChange={(e) => setTeamId(e.target.value)}>
                      <option value="">Select team…</option>
                      {teams.map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label" htmlFor="assign-priority">Priority</label>
                    <select id="assign-priority" className="input" value={priority} onChange={(e) => setPriority(e.target.value)}>
                      {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label" htmlFor="assign-target">Target completion</label>
                    <input id="assign-target" type="date" className="input" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} />
                  </div>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <button type="button" disabled={Boolean(busy)} className="btn-primary !py-2.5"
                    onClick={() => {
                      if (!teamId) { toast('Select a field team first.', 'error'); return; }
                      act('assign', { teamId, priority, targetDate: targetDate || undefined });
                    }}>
                    {busy === 'assign' ? <span className="spinner" /> : <Icon name="faScrewdriverWrench" />} Assign Team
                  </button>
                  <button type="button" disabled={Boolean(busy)} className="btn-secondary !py-2.5"
                    onClick={() => act('priority', { priority })}>
                    {busy === 'priority' ? <span className="spinner" /> : <Icon name="faFlag" />} Set Priority Only
                  </button>
                </div>
              </div>
            )}

            {isField && (
              <div className="mt-5 space-y-5">
                <div className="flex flex-wrap gap-2.5">
                  {r.status === 'Assigned' && <ActionButton busy={busy} onAct={act} action="accept" label="Accept Assignment" icon="faCircleCheck" primary />}
                  {['Assigned', 'Reopened', 'On Hold'].includes(r.status) && <ActionButton busy={busy} onAct={act} action="start" label="Start Work" icon="faScrewdriverWrench" primary />}
                  <ActionButton busy={busy} onAct={act} action="note" label="Add Progress Note" icon="faFileLines" />
                  <ActionButton busy={busy} onAct={act} action="reassign" label="Request Reassignment" icon="faUsers" />
                  <ActionButton busy={busy} onAct={act} action="unable" label="Unable to Complete" icon="faTriangleExclamation" />
                  {r.status === 'Assigned' && <ActionButton busy={busy} onAct={act} action="rejectAssignment" label="Reject Assignment" icon="faBan" />}
                </div>
                <div>
                  <label className="label" htmlFor="progress-range">Progress: {progress}%</label>
                  <input id="progress-range" type="range" min="0" max="95" step="5" value={progress}
                    onChange={(e) => setProgress(Number(e.target.value))} className="w-full accent-[#DC2626]" />
                  <button type="button" disabled={Boolean(busy)} className="btn-secondary mt-2 !py-2.5"
                    onClick={() => act('progress', { progress })}>
                    {busy === 'progress' ? <span className="spinner" /> : <Icon name="faGaugeHigh" />} Update Progress
                  </button>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-dashed border-line p-4">
                    <p className="font-heading text-xs font-bold uppercase tracking-wider text-muted">Before photos</p>
                    <input type="file" accept="image/*" multiple aria-label="Upload before photos" className="mt-3 w-full text-xs text-muted"
                      onChange={(e) => onProof(e.target.files, setBefore)} />
                    {before.length > 0 && <p className="mt-2 text-xs text-bright">{before.length} before photo(s) ready — attached on progress/completion.</p>}
                    <button type="button" disabled={!before.length || Boolean(busy)} className="btn-secondary mt-3 !px-4 !py-2 !text-xs"
                      onClick={() => act('progress', { progress, beforeEvidence: before })}>
                      Attach Before Photos
                    </button>
                  </div>
                  <div className="rounded-2xl border border-dashed border-crimson/50 p-4">
                    <p className="font-heading text-xs font-bold uppercase tracking-wider text-bright">After / completion proof *</p>
                    <input type="file" accept="image/*" multiple aria-label="Upload completion proof" className="mt-3 w-full text-xs text-muted"
                      onChange={(e) => onProof(e.target.files, setProof)} />
                    {proof.length > 0 && (
                      <div className="mt-2 flex gap-2">
                        {proof.map((p, i) => (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img key={i} src={p.url} alt={p.name} className="h-14 w-14 rounded-xl object-cover" />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <button type="button" disabled={Boolean(busy)} className="btn-primary"
                  onClick={() => act('complete', { completionEvidence: proof, beforeEvidence: before })}>
                  {busy === 'complete' ? <><span className="spinner" /> Submitting…</> : <><Icon name="faShieldHalved" /> Submit Completion for Verification</>}
                </button>
                <p className="text-xs text-muted">Completion is not final until the authority verifies your evidence.</p>
              </div>
            )}

            {isReporter && !isAuthority && r.status === 'Resolved' && (
              <div className="mt-5">
                <p className="mb-3 text-sm text-muted">Still seeing this hazard? Add a note above explaining why, then reopen.</p>
                <ActionButton busy={busy} onAct={act} action="citizen-reopen" label="Reopen — Issue Still Present" icon="faTriangleExclamation" primary />
              </div>
            )}
          </section>
        )}

        {r.internalNotes?.length > 0 && isAuthority && (
          <section aria-label="Internal notes">
            <h5 className="label">Internal notes</h5>
            <ul className="space-y-2">
              {r.internalNotes.map((n, i) => (
                <li key={i} className="rounded-2xl border border-line bg-onyx px-4 py-3 text-sm text-muted">
                  <b className="text-white">{n.by}</b> ({n.role}) · {timeAgo(n.at)} — {n.note}
                </li>
              ))}
            </ul>
          </section>
        )}

        <section aria-label="Status history">
          <h5 className="label">Status history</h5>
          <ol className="relative space-y-4 border-l-2 border-line pl-6">
            {history.map((h) => (
              <li key={h._id} className="relative">
                <span className="absolute -left-[33px] top-1 flex h-4 w-4 items-center justify-center rounded-full border-2 border-charcoal bg-crimson shadow-crimson" />
                <p className="text-sm">
                  <b className="text-white">{h.from ? `${h.from} → ${h.to}` : h.to}</b>
                  <span className="text-muted"> · {h.byName} · {formatDate(h.at)}</span>
                </p>
                {h.note && <p className="mt-0.5 text-sm text-muted">{h.note}</p>}
              </li>
            ))}
          </ol>
        </section>

        <div className="flex flex-wrap gap-3">
          <a className="btn-secondary !py-2.5" target="_blank" rel="noreferrer"
            href={`https://www.openstreetmap.org/directions?to=${r.lat}%2C${r.lng}`}>
            <Icon name="faRoute" className="text-bright" /> Navigate (OpenStreetMap)
          </a>
          <button type="button" className="btn-ghost" onClick={onClose}>Close</button>
        </div>
      </div>
    </Modal>
  );
}

export function ReportsTable({ reports, user, teams = [], onChanged, showReporter = false }) {
  const [selected, setSelected] = useState(null);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [category, setCategory] = useState('all');
  const [priority, setPriority] = useState('all');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const perPage = 8;

  const priorityOrder = { Critical: 0, High: 1, Medium: 2, Low: 3 };
  const filtered = reports.filter((r) => {
    const q = query.toLowerCase();
    return (!q || [r.title, r.reportId, r.area, r.street, r.reporterName].join(' ').toLowerCase().includes(q))
      && (status === 'all' || r.status === status)
      && (category === 'all' || r.category === category)
      && (priority === 'all' || r.priority === priority);
  }).sort((a, b) => {
    if (sort === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
    if (sort === 'priority') return (priorityOrder[a.priority] ?? 9) - (priorityOrder[b.priority] ?? 9)
      || new Date(b.createdAt) - new Date(a.createdAt);
    if (sort === 'title') return String(a.title).localeCompare(String(b.title));
    return new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt);
  });
  const pages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safePage = Math.min(page, pages);
  const pageItems = filtered.slice((safePage - 1) * perPage, safePage * perPage);
  const hasFilters = query || status !== 'all' || category !== 'all' || priority !== 'all';
  const clearFilters = () => { setQuery(''); setStatus('all'); setCategory('all'); setPriority('all'); setPage(1); };

  return (
    <div className="card min-w-0 overflow-hidden">
      <div className="flex flex-wrap gap-3 border-b border-line bg-deep/50 px-5 py-4">
        <div className="relative min-w-[200px] flex-1">
          <Icon name="faMagnifyingGlass" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
          <input aria-label="Search reports" className="input !pl-11" placeholder="Search title, report ID, area…"
            value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} />
        </div>
        <select aria-label="Filter by status" className="input !w-auto" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="all">All statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select aria-label="Filter by category" className="input !w-auto" value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }}>
          <option value="all">All categories</option>
          {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </select>
        <select aria-label="Filter by priority" className="input !w-auto" value={priority} onChange={(e) => { setPriority(e.target.value); setPage(1); }}>
          <option value="all">All priorities</option>
          {PRIORITIES.map((pr) => <option key={pr}>{pr}</option>)}
        </select>
        <select aria-label="Sort reports" className="input !w-auto" value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }}>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="priority">Priority first</option>
          <option value="title">Title A–Z</option>
        </select>
        {hasFilters && (
          <button type="button" onClick={clearFilters} className="btn-ghost !px-3 !py-2 !text-xs">
            <Icon name="faXmark" /> Clear
          </button>
        )}
        <p className="w-full text-xs text-muted" aria-live="polite">
          <b className="text-white">{filtered.length}</b> of {reports.length} reports
          {hasFilters ? ' match the current search and filters' : ' in this view'}
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="p-5">
          <EmptyState icon="faClipboardList" title="No reports match"
            body="No hazard reports match the current search and filters. Clear the filters or check back after new reports arrive."
            action={hasFilters ? <button type="button" onClick={clearFilters} className="btn-secondary !py-2.5">Clear search &amp; filters</button> : null} />
        </div>
      ) : (
        <>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[760px]">
              <thead className="border-b border-line bg-onyx/60">
                <tr>
                  <th className="table-head">Report</th>
                  <th className="table-head">Category / Area</th>
                  {showReporter && <th className="table-head">Reporter</th>}
                  <th className="table-head">Priority</th>
                  <th className="table-head">Status</th>
                  <th className="table-head">Updated</th>
                  <th className="table-head"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {pageItems.map((r) => (
                  <tr key={r._id} className={`transition hover:bg-deep/60 ${r.priority === 'Critical' ? 'shadow-[inset_3px_0_0_#DC2626]' : ''}`}>
                    <td className="table-cell">
                      <p className="font-heading text-[11px] font-bold tracking-wider text-bright">{r.reportId}</p>
                      <p className="mt-0.5 max-w-[320px] truncate font-semibold text-white">{r.title}</p>
                    </td>
                    <td className="table-cell text-muted">{categoryName(r.category)}<br /><span className="text-xs">{r.area}</span></td>
                    {showReporter && <td className="table-cell text-muted">{r.reporterName || 'Citizen'}</td>}
                    <td className="table-cell"><PriorityBadge value={r.priority} /></td>
                    <td className="table-cell"><StatusBadge status={r.status} /></td>
                    <td className="table-cell whitespace-nowrap text-muted">{timeAgo(r.updatedAt || r.createdAt)}</td>
                    <td className="table-cell text-right">
                      <button type="button" onClick={() => setSelected(r)} className="btn-secondary !px-4 !py-2 !text-xs">
                        <Icon name="faEye" className="text-bright" /> Open
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="space-y-3 p-4 md:hidden">
            {pageItems.map((r) => (
              <button key={r._id} type="button" onClick={() => setSelected(r)}
                className="w-full rounded-3xl border border-line bg-onyx p-4 text-left transition hover:border-crimson">
                <p className="font-heading text-[11px] font-bold tracking-wider text-bright">{r.reportId} · {r.area}</p>
                <p className="mt-1 font-semibold leading-snug text-white">{r.title}</p>
                <p className="mt-1 text-xs text-muted">{categoryName(r.category)} · {timeAgo(r.updatedAt || r.createdAt)}</p>
                <span className="mt-3 flex flex-wrap gap-2"><StatusBadge status={r.status} /><PriorityBadge value={r.priority} /></span>
              </button>
            ))}
          </div>
          <div className="border-t border-line px-5 py-4">
            <Pagination page={safePage} pages={pages} onPage={setPage}
              total={filtered.length} perPage={perPage} label="reports" />
          </div>
        </>
      )}

      <ReportDetail report={selected} user={user} teams={teams}
        onClose={() => setSelected(null)}
        onChanged={() => { onChanged?.(); }} />
    </div>
  );
}
