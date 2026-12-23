import { json, fail, cleanString, currentUser, audit, notify, notifyRole } from '@/lib/api';
import { persist, uid, publicReport } from '@/lib/store';
import { PRIORITIES } from '@/lib/constants';

/**
 * Single workflow endpoint for the full report lifecycle. Every transition is
 * permission-checked server-side, recorded in StatusHistory + AuditLog, and
 * triggers in-app notifications. Unverified work can never jump to Resolved.
 */
const AUTHORITY_ACTIONS = {
  'under-review': 'Under Review',
  verify: 'Verified',
  reject: 'Rejected',
  duplicate: 'Duplicate',
  hold: 'On Hold',
  reopen: 'Reopened',
  'approve-resolution': 'Resolved',
};
const FIELD_ACTIONS = {
  accept: 'Assigned',
  start: 'In Progress',
  progress: 'In Progress',
  complete: 'Awaiting Verification',
  rejectAssignment: 'Verified',
  reassign: 'Verified',
  unable: 'On Hold',
};

export async function POST(req, { params }) {
  const { id } = await params;
  const { state, user } = await currentUser(req);
  if (!user) return fail('Please sign in.', 401);
  const report = state.reports.find((r) => r._id === id || r.reportId === id);
  if (!report) return fail('Report not found.', 404);
  const body = await req.json().catch(() => ({}));
  const action = cleanString(body.action, 40);
  const note = cleanString(body.note, 1000);
  const from = report.status;
  let to = null;

  const isAuthority = ['authority', 'admin'].includes(user.role);
  const isField = user.role === 'field-team';
  const ownsAssignment = isField && report.assignedTeamId && report.assignedTeamId === user.teamId;
  const isReporter = report.reporterId === user._id;

  if (action === 'assign') {
    if (!isAuthority) return fail('Only the municipal authority can assign field teams.', 403);
    if (!['Verified', 'Reopened', 'On Hold', 'Assigned'].includes(report.status)) return fail(`A report in "${report.status}" cannot be assigned yet. Verify it first.`);
    const team = state.fieldTeams.find((t) => t._id === body.teamId);
    if (!team) return fail('Please select a valid field team.');
    report.assignedTeamId = team._id;
    report.targetDate = body.targetDate ? new Date(body.targetDate).toISOString() : report.targetDate;
    if (PRIORITIES.includes(body.priority)) report.priority = body.priority;
    to = 'Assigned';
    const assignment = {
      _id: uid('a'), reportId: report._id, teamId: team._id, assignedBy: user._id,
      status: 'Assigned', targetDate: report.targetDate, notes: note || 'Inspect, document and resolve with before/after evidence.',
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    };
    state.assignments.unshift(assignment);
    await persist('assignments', assignment);
    const lead = state.users.find((u) => u._id === team.leadUserId);
    if (lead) await notify(state, lead._id, 'New assignment', `${report.reportId} — ${report.title} assigned to ${team.name}.`, 'assignment', report._id);
  } else if (action === 'priority') {
    if (!isAuthority) return fail('Only the municipal authority can set priority.', 403);
    if (!PRIORITIES.includes(body.priority)) return fail('Choose a valid priority.');
    report.priority = body.priority;
    to = report.status;
  } else if (action === 'note') {
    if (!isAuthority && !ownsAssignment) return fail('You cannot add notes to this report.', 403);
    if (!note) return fail('Write a note first.');
    report.internalNotes = report.internalNotes || [];
    report.internalNotes.unshift({ by: user.name, role: user.role, note, at: new Date().toISOString() });
    to = report.status;
  } else if (AUTHORITY_ACTIONS[action]) {
    if (!isAuthority) return fail('Only the municipal authority can perform this action.', 403);
    to = AUTHORITY_ACTIONS[action];
    if (action === 'reject' && !note) return fail('A rejection reason is required so the citizen understands why.');
    if (action === 'duplicate') {
      report.duplicateOf = cleanString(body.duplicateOf, 40) || report.duplicateOf;
      if (!report.duplicateOf) return fail('Specify the original report ID this duplicates.');
    }
    if (action === 'approve-resolution') {
      if (!['Awaiting Verification', 'Work Completed'].includes(report.status)) {
        return fail('Resolution can only be approved after the field team submits completion proof (Awaiting Verification).');
      }
      report.resolvedAt = new Date().toISOString();
      report.progress = 100;
    }
    if (action === 'reopen') {
      report.reopenedCount = (report.reopenedCount || 0) + 1;
      report.resolvedAt = null;
    }
    if (action === 'reject') report.rejectionReason = note;
  } else if (FIELD_ACTIONS[action]) {
    if (!ownsAssignment) return fail('Field teams can only act on assignments given to their own team.', 403);
    to = FIELD_ACTIONS[action];
    if (action === 'start' && !['Assigned', 'Reopened', 'On Hold'].includes(report.status)) return fail(`Work cannot start from "${report.status}". Accept the assignment first.`);
    if (action === 'progress') {
      const p = Number(body.progress);
      if (Number.isFinite(p)) report.progress = Math.min(95, Math.max(0, p));
    }
    if (action === 'complete') {
      const proof = Array.isArray(body.completionEvidence) ? body.completionEvidence.filter((e) => e.url) : [];
      if (!proof.length && !(report.completionEvidence || []).length) {
        return fail('Upload at least one after/completion photo before submitting for verification.');
      }
      report.completionEvidence = [...(report.completionEvidence || []), ...proof.map((e) => ({
        kind: cleanString(e.kind, 30) || 'after-photo',
        url: String(e.url).slice(0, 1500000), name: cleanString(e.name, 120) || 'Completion evidence',
      }))];
      report.progress = 100;
      // Work Completed is recorded in history, then it awaits authority verification.
      const wc = { _id: uid('h'), reportId: report._id, from: report.status, to: 'Work Completed', byUserId: user._id, byName: user.name, note: note || 'Field work completed with evidence.', at: new Date().toISOString() };
      state.history.unshift(wc);
      await persist('history', wc);
    }
    if (['rejectAssignment', 'reassign', 'unable'].includes(action) && !note) {
      return fail('Please add a reason so the authority can re-plan this work.');
    }
    if (action === 'rejectAssignment' || action === 'reassign') report.assignedTeamId = null;
    if (Array.isArray(body.beforeEvidence) && body.beforeEvidence.length) {
      report.evidence = [...(report.evidence || []), ...body.beforeEvidence.filter((e) => e.url).map((e) => ({
        kind: 'before-photo', url: String(e.url).slice(0, 1500000), name: cleanString(e.name, 120) || 'Before photo',
      }))];
    }
  } else if (action === 'citizen-reopen') {
    if (!isReporter && user.role !== 'admin') return fail('Only the reporting citizen can request reopening.', 403);
    if (report.status !== 'Resolved') return fail('Only resolved reports can be reopened.');
    if (!note) return fail('Tell us why the issue is still present.');
    to = 'Reopened';
    report.reopenedCount = (report.reopenedCount || 0) + 1;
    report.resolvedAt = null;
  } else {
    return fail(`Unknown action "${action}".`);
  }

  report.status = to;
  report.updatedAt = new Date().toISOString();
  const history = {
    _id: uid('h'), reportId: report._id, from, to,
    byUserId: user._id, byName: user.name,
    note: note || defaultNote(action, to), at: report.updatedAt,
  };
  state.history.unshift(history);
  await persist('reports', report);
  await persist('history', history);
  await audit(state, user, `report.${action}`, 'report', report.reportId, `${from} → ${to}${note ? `: ${note}` : ''}`);

  // Notifications: reporter always; authority on field updates; team on authority updates.
  if (report.reporterId !== user._id) {
    await notify(state, report.reporterId, `Report ${to}`, `${report.reportId} — ${report.title} is now ${to}.`, 'report', report._id);
  }
  if (isField) await notifyRole(state, 'authority', 'Field team update', `${report.reportId} — ${report.title} is now ${to}.`, 'assignment', report._id);
  if (isAuthority && report.assignedTeamId) {
    const team = state.fieldTeams.find((t) => t._id === report.assignedTeamId);
    const lead = team && state.users.find((u) => u._id === team.leadUserId);
    if (lead && lead._id !== user._id) await notify(state, lead._id, 'Assignment update', `${report.reportId} — ${report.title} is now ${to}.`, 'assignment', report._id);
  }

  return json({ ok: true, report: publicReport(report, user), message: `${report.reportId} updated: ${from} → ${to}.` });
}

function defaultNote(action, to) {
  const map = {
    verify: 'Verified by municipal authority after evidence inspection.',
    'under-review': 'Taken under review by municipal authority.',
    assign: 'Assigned to field team with target date.',
    accept: 'Assignment accepted by field team.',
    start: 'Field work started on site.',
    progress: 'Progress updated by field team.',
    complete: 'Completion proof submitted — awaiting authority verification.',
    'approve-resolution': 'Completion evidence verified. Hazard resolved.',
    reopen: 'Reopened — issue reported as unresolved.',
    hold: 'Placed on hold.',
  };
  return map[action] || `Status changed to ${to}.`;
}
