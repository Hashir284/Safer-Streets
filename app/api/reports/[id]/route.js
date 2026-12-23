import { json, fail, currentUser } from '@/lib/api';
import { publicReport } from '@/lib/store';

export async function GET(req, { params }) {
  const { id } = await params;
  const { state, user } = await currentUser(req);
  const report = state.reports.find((r) => r._id === id || r.reportId === id);
  if (!report) return fail('Report not found.', 404);
  const history = state.history
    .filter((h) => h.reportId === report._id)
    .sort((a, b) => new Date(a.at) - new Date(b.at));
  return json({
    ok: true,
    report: {
      ...publicReport(report, user),
      reporterName: state.users.find((u) => u._id === report.reporterId)?.name || 'Citizen',
      teamName: state.fieldTeams.find((t) => t._id === report.assignedTeamId)?.name || null,
    },
    history,
  });
}
