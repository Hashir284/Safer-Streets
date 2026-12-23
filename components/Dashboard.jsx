'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { usePathname, useRouter } from 'next/navigation';
import { AREAS, CATEGORIES, ROLE_LABELS, categoryName } from '@/lib/constants';
import {
  Icon, Logo, Modal, EmptyState, SkeletonCards, StatusBadge, PriorityBadge,
  apiFetch, useToast, timeAgo, formatDate,
} from './ui';
import { ReportsTable, ReportDetail } from './Reports';
import ReportForm from './ReportForm';
import RoutePlanner from './RoutePlanner';
import {
  ChartCard, CategoryBar, StatusDonut, MonthlyArea, AreaBar, TeamWorkload, SeverityLine,
} from './Charts';

const SafetyMap = dynamic(() => import('./SafetyMap'), { ssr: false });

export const NAV = {
  citizen: [
    ['dashboard', 'Dashboard', 'faGaugeHigh'], ['report-hazard', 'Report a Hazard', 'faTriangleExclamation'],
    ['my-reports', 'My Reports', 'faClipboardList'], ['nearby-hazards', 'Nearby Hazards', 'faLocationDot'],
    ['safety-map', 'Safety Map', 'faMapLocationDot'], ['notifications', 'Notifications', 'faBell'],
    ['saved-locations', 'Saved Locations', 'faBookmark'], ['profile', 'Profile', 'faUser'], ['help', 'Help', 'faCircleQuestion'],
  ],
  authority: [
    ['dashboard', 'Dashboard', 'faGaugeHigh'], ['reports', 'Reports', 'faClipboardList'],
    ['assignments', 'Assignments', 'faListCheck'], ['teams', 'Field Teams', 'faUsers'],
    ['areas', 'Areas', 'faCity'], ['priority-queue', 'Priority Queue', 'faFlag'],
    ['verification', 'Verification', 'faShieldHalved'], ['analytics', 'Analytics', 'faChartLine'],
    ['notifications', 'Notifications', 'faBell'], ['activity-logs', 'Activity Logs', 'faScroll'], ['profile', 'Profile', 'faUser'],
  ],
  'field-team': [
    ['dashboard', 'Dashboard', 'faGaugeHigh'], ['assignments', 'Assignments', 'faListCheck'],
    ['today', "Today's Tasks", 'faCalendarDays'], ['task', 'Current Task', 'faScrewdriverWrench'],
    ['completed', 'Completed', 'faCircleCheck'], ['notifications', 'Notifications', 'faBell'], ['profile', 'Profile', 'faUser'],
  ],
  admin: [
    ['dashboard', 'Dashboard', 'faGaugeHigh'], ['users', 'All Users', 'faUsers'],
    ['citizens', 'Citizens', 'faUser'], ['authorities', 'Authorities', 'faBuildingShield'],
    ['field-teams', 'Field Teams', 'faScrewdriverWrench'], ['reports', 'Reports', 'faClipboardList'],
    ['assignments', 'Assignments', 'faListCheck'], ['categories', 'Categories', 'faLayerGroup'],
    ['areas', 'Areas', 'faCity'], ['verification', 'Verification', 'faShieldHalved'],
    ['analytics', 'Analytics', 'faChartLine'], ['notifications', 'Notifications', 'faBell'],
    ['integrations', 'Integrations', 'faPlug'], ['ai-settings', 'AI Settings', 'faRobot'],
    ['system-settings', 'System Settings', 'faGear'], ['audit-logs', 'Audit Logs', 'faScroll'],
  ],
};
const BASE = { citizen: '/citizen', authority: '/authority', 'field-team': '/field-team', admin: '/admin' };
const TITLES = {
  dashboard: ['Dashboard', 'Your live SafeRoute overview, computed from real platform records.'],
  'report-hazard': ['Report a Hazard', 'Multi-step reporting with map pin, evidence, duplicate warning and AI assistance.'],
  'my-reports': ['My Reports', 'Track every status change from submission to verified resolution.'],
  'nearby-hazards': ['Nearby Hazards', 'Open reported hazards sorted by distance from you or your saved area.'],
  'safety-map': ['Safety Map & Routes', 'Live hazard map plus OSRM safe-route assistance.'],
  notifications: ['Notifications', 'Report, assignment and verification updates.'],
  'saved-locations': ['Saved Locations', 'Places you travel often — home, office, school routes.'],
  profile: ['Profile', 'Your account details and role information.'],
  help: ['Help Centre', 'How reporting, verification and resolution work.'],
  reports: ['Hazard Reports', 'Review, verify, prioritise and assign incoming citizen reports.'],
  assignments: ['Assignments', 'Field-team assignments and their live status.'],
  teams: ['Field Teams', 'Teams, coverage areas, specialties and workload.'],
  areas: ['Areas', 'Karachi areas with report and resolution counts.'],
  'priority-queue': ['Priority Queue', 'Critical and high-priority hazards first.'],
  verification: ['Verification', 'Completion proof awaiting authority verification.'],
  analytics: ['Analytics', 'Real aggregations from the SafeRoute database — exportable and printable.'],
  'activity-logs': ['Activity Logs', 'Every workflow transition with actor and timestamp.'],
  today: ["Today's Tasks", 'Assignments due today and work already in progress.'],
  task: ['Current Task', 'Your active assignment with location, evidence and workflow actions.'],
  completed: ['Completed Work', 'Tasks submitted for verification and verified resolved.'],
  users: ['All Users', 'Manage every SafeRoute account and role.'],
  citizens: ['Citizens', 'Registered citizen reporters.'],
  authorities: ['Municipal Authorities', 'Approve, suspend and manage authority accounts.'],
  'field-teams': ['Field Teams', 'Create teams and manage field accounts.'],
  categories: ['Hazard Categories', 'The categories citizens can report.'],
  integrations: ['Integrations', 'Live configuration state of every external service.'],
  'ai-settings': ['AI Settings', 'OpenRouter hazard-intelligence configuration.'],
  'system-settings': ['System Settings', 'Platform identity, maintenance and system health.'],
  'audit-logs': ['Audit Logs', 'Security and administration audit trail.'],
};

function Kpi({ icon, label, value, hint, accent = false }) {
  return (
    <div className={`card group p-5 transition hover:-translate-y-1 hover:border-crimson/60 ${accent ? '!border-crimson/50 bg-crimson/5' : ''}`}>
      <div className="flex items-center justify-between">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-crimson/12 text-bright transition group-hover:scale-110">
          <Icon name={icon} />
        </span>
        <span className="font-display text-3xl font-bold text-white">{value}</span>
      </div>
      <p className="mt-3 font-heading text-xs font-bold uppercase tracking-wider text-muted">{label}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export default function Dashboard({ role, section }) {
  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast();
  const [user, setUser] = useState(null);
  const [dataMode, setDataMode] = useState('');
  const [reports, setReports] = useState([]);
  const [allReports, setAllReports] = useState([]);
  const [teams, setTeams] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const mainRef = useRef(null);

  const load = useCallback(async () => {
    try {
      const me = await apiFetch('/api/auth/me');
      if (!me.user) { router.replace(`/login?next=${encodeURIComponent(pathname)}`); return; }
      if (me.user.role !== role) { router.replace('/unauthorized'); return; }
      setUser(me.user);
      setDataMode(me.dataMode);
      const scope = role === 'citizen' ? 'mine' : role === 'field-team' ? 'assigned' : 'all';
      const [mine, all, teamData, notif] = await Promise.all([
        apiFetch(`/api/reports?scope=${scope}&limit=100`),
        apiFetch('/api/reports?limit=100'),
        apiFetch('/api/teams'),
        apiFetch('/api/notifications'),
      ]);
      setReports(mine.reports);
      setAllReports(all.reports);
      setTeams(teamData.teams);
      setNotifications(notif.notifications);
      if (role !== 'citizen') {
        try { setAnalytics(await apiFetch('/api/analytics')); } catch { /* citizen-safe */ }
      }
    } catch (err) {
      toast(err.message, 'error');
    } finally { setLoading(false); }
  }, [role, router, pathname, toast]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (!mainRef.current || loading) return;
    let ctx;
    (async () => {
      const gsap = (await import('gsap')).default;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      ctx = gsap.context(() => {
        gsap.fromTo('.dash-in', { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.65, stagger: 0.07, ease: 'power3.out', clearProps: 'transform' });
      }, mainRef);
    })();
    return () => ctx?.revert();
  }, [loading, section]);

  const unread = notifications.filter((n) => !n.read).length;
  const [title, subtitle] = TITLES[section] || ['Dashboard', ''];

  const logout = async () => {
    try {
      const data = await apiFetch('/api/auth/logout', { method: 'POST' });
      toast(data.message);
      router.push('/');
      router.refresh();
    } catch (err) { toast(err.message, 'error'); }
  };

  const markAllRead = async () => {
    try {
      const data = await apiFetch('/api/notifications', { method: 'PATCH', body: JSON.stringify({ all: true }) });
      toast(data.message);
      setNotifications((n) => n.map((x) => ({ ...x, read: true })));
    } catch (err) { toast(err.message, 'error'); }
  };

  if (loading || !user) {
    return (
      <div className="flex min-h-screen bg-onyx">
        <div className="hidden w-72 border-r border-line bg-charcoal p-6 lg:block"><div className="skeleton h-11 rounded-2xl" /><div className="skeleton mt-8 h-96 rounded-3xl" /></div>
        <div className="flex-1 p-6"><div className="skeleton h-14 rounded-3xl" /><div className="mt-6"><SkeletonCards /></div></div>
      </div>
    );
  }

  const nav = NAV[role];
  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-5 pb-5 pt-6">
        <Logo compact={collapsed} />
        <button type="button" aria-label="Close sidebar" className="text-muted hover:text-white lg:hidden" onClick={() => setSidebarOpen(false)}>
          <Icon name="faXmark" />
        </button>
      </div>
      {!collapsed && (
        <div className="mx-5 mb-5 rounded-2xl border border-crimson/35 bg-crimson/8 px-4 py-3">
          <p className="font-heading text-[10px] font-bold uppercase tracking-[0.2em] text-bright">{ROLE_LABELS[role]} Portal</p>
          <p className="mt-1 truncate text-sm font-semibold text-white">{user.name}</p>
          <p className="truncate text-xs text-muted">{user.email}</p>
        </div>
      )}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4" aria-label={`${ROLE_LABELS[role]} navigation`}>
        {nav.map(([slug, label, icon]) => {
          const active = section === slug;
          return (
            <Link key={slug} href={`${BASE[role]}/${slug}`} onClick={() => setSidebarOpen(false)}
              className={`group flex items-center gap-3 rounded-2xl px-3.5 py-2.5 font-heading text-[13px] font-bold transition ${
                active ? 'bg-crimson text-white shadow-crimson' : 'text-muted hover:bg-deep hover:text-white'}`}
              aria-current={active ? 'page' : undefined}>
              <Icon name={icon} className={`w-4 shrink-0 ${active ? 'text-white' : 'text-bright/80 group-hover:text-bright'}`} />
              {!collapsed && <span className="flex-1">{label}</span>}
              {!collapsed && slug === 'notifications' && unread > 0 && (
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${active ? 'bg-white text-crimson' : 'bg-crimson text-white'}`}>{unread}</span>
              )}
            </Link>
          );
        })}
      </nav>
      <div className="space-y-1 border-t border-line p-3">
        <Link href="/" className="flex items-center gap-3 rounded-2xl px-3.5 py-2.5 font-heading text-[13px] font-bold text-muted transition hover:bg-deep hover:text-white">
          <Icon name="faHouse" className="w-4 text-bright/80" />{!collapsed && 'Public Website'}
        </Link>
        <button type="button" onClick={logout} className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 font-heading text-[13px] font-bold text-muted transition hover:bg-crimson/15 hover:text-bright">
          <Icon name="faRightFromBracket" className="w-4" />{!collapsed && 'Sign Out'}
        </button>
        <button type="button" onClick={() => setCollapsed((v) => !v)} aria-label="Collapse sidebar"
          className="hidden w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 font-heading text-[13px] font-bold text-muted transition hover:bg-deep hover:text-white lg:flex">
          <Icon name="faBars" className="w-4" />{!collapsed && 'Collapse'}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-onyx">
      <aside className={`fixed inset-y-0 left-0 z-[90] hidden border-r border-line bg-charcoal transition-all duration-300 lg:block ${collapsed ? 'w-[76px]' : 'w-72'}`}>
        {sidebar}
      </aside>
      {sidebarOpen && (
        <div className="fixed inset-0 z-[95] lg:hidden">
          <button type="button" aria-label="Close menu overlay" className="absolute inset-0 bg-black/70" onClick={() => setSidebarOpen(false)} />
          <aside className="modal-in absolute inset-y-0 left-0 w-[84vw] max-w-xs border-r border-line bg-charcoal">{sidebar}</aside>
        </div>
      )}

      <div className={`transition-all duration-300 ${collapsed ? 'lg:pl-[76px]' : 'lg:pl-72'}`}>
        <header className="no-print sticky top-0 z-[80] border-b border-line bg-onyx/92 backdrop-blur-xl">
          <div className="flex h-[72px] items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button type="button" aria-label="Open sidebar" className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-charcoal text-white lg:hidden"
              onClick={() => setSidebarOpen(true)}>
              <Icon name="faBars" />
            </button>
            <div className="min-w-0">
              <p className="truncate font-heading text-[11px] font-bold uppercase tracking-[0.18em] text-muted">
                {ROLE_LABELS[role]} <span className="mx-1 text-crimson">/</span> {title}
              </p>
              <h1 className="truncate font-display text-lg font-bold text-white sm:text-xl">{title}</h1>
            </div>
            <div className="ml-auto flex items-center gap-2.5">
              {role === 'citizen' && (
                <Link href="/citizen/report-hazard" className="btn-primary hidden !px-5 !py-2.5 md:inline-flex">
                  <Icon name="faTriangleExclamation" /> Report Hazard
                </Link>
              )}
              <div className="relative">
                <button type="button" aria-label={`Notifications, ${unread} unread`} onClick={() => { setNotifOpen((v) => !v); setProfileOpen(false); }}
                  className="relative flex h-11 w-11 items-center justify-center rounded-full border border-line bg-charcoal text-muted transition hover:border-crimson hover:text-white">
                  <Icon name="faBell" />
                  {unread > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-crimson px-1 text-[10px] font-bold text-white">{unread}</span>}
                </button>
                {notifOpen && (
                  <div className="modal-in absolute right-0 top-14 w-[min(88vw,360px)] rounded-3xl border border-line bg-charcoal p-4 shadow-premium">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display font-bold text-white">Notifications</h3>
                      <button type="button" onClick={markAllRead} className="text-xs font-bold text-bright hover:text-white">Mark all read</button>
                    </div>
                    <ul className="mt-3 max-h-80 space-y-2 overflow-y-auto">
                      {notifications.slice(0, 8).map((n) => (
                        <li key={n._id} className={`rounded-2xl border px-3.5 py-3 ${n.read ? 'border-line bg-onyx' : 'border-crimson/45 bg-crimson/8'}`}>
                          <p className="text-sm font-semibold text-white">{n.title}</p>
                          <p className="mt-0.5 text-xs leading-relaxed text-muted">{n.body}</p>
                          <p className="mt-1 text-[11px] text-muted">{timeAgo(n.createdAt)}</p>
                        </li>
                      ))}
                      {notifications.length === 0 && <li className="py-6 text-center text-sm text-muted">No notifications yet.</li>}
                    </ul>
                    <Link href={`${BASE[role]}/notifications`} onClick={() => setNotifOpen(false)} className="btn-secondary mt-3 w-full !py-2.5 !text-xs">
                      View all notifications
                    </Link>
                  </div>
                )}
              </div>
              <div className="relative">
                <button type="button" aria-label="Profile menu" onClick={() => { setProfileOpen((v) => !v); setNotifOpen(false); }}
                  className="flex items-center gap-2.5 rounded-full border border-line bg-charcoal py-1.5 pl-1.5 pr-3 transition hover:border-crimson">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-crimson font-display text-sm font-bold text-white">
                    {user.name.charAt(0)}
                  </span>
                  <span className="hidden max-w-[130px] truncate font-heading text-[13px] font-bold text-white sm:block">{user.name.split(' ')[0]}</span>
                  <Icon name="faChevronDown" className="text-[10px] text-muted" />
                </button>
                {profileOpen && (
                  <div className="modal-in absolute right-0 top-14 w-60 rounded-3xl border border-line bg-charcoal p-3 shadow-premium">
                    <div className="px-3 py-2">
                      <p className="truncate font-semibold text-white">{user.name}</p>
                      <p className="truncate text-xs text-muted">{user.email}</p>
                      <p className="mt-1 font-heading text-[11px] font-bold uppercase tracking-wider text-bright">{ROLE_LABELS[user.role]}</p>
                    </div>
                    <Link href={role === 'admin' ? '/admin/users' : `${BASE[role]}/profile`} onClick={() => setProfileOpen(false)}
                      className="block rounded-2xl px-3 py-2.5 text-sm font-semibold text-soft transition hover:bg-deep">My Profile</Link>
                    <Link href="/" className="block rounded-2xl px-3 py-2.5 text-sm font-semibold text-soft transition hover:bg-deep">Public Website</Link>
                    <button type="button" onClick={logout} className="block w-full rounded-2xl px-3 py-2.5 text-left text-sm font-semibold text-bright transition hover:bg-crimson/15">
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <main ref={mainRef} className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="dash-in mb-6">
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">{title}</h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">{subtitle}</p>
            {dataMode === 'memory-demo' && (
              <p className="mt-3 inline-flex flex-wrap items-center gap-2 rounded-full border border-amberwarn/45 bg-amberwarn/10 px-3.5 py-1.5 text-xs font-semibold text-amberwarn">
                <Icon name="faDatabase" /> Demo data mode — seeded records, resets on restart. Set MONGODB_URI for Atlas persistence.
              </p>
            )}
          </div>
          <SectionView
            role={role} section={section} user={user} reports={reports} allReports={allReports}
            teams={teams} notifications={notifications} analytics={analytics} reload={load}
          />
        </main>
      </div>
    </div>
  );
}

/* ============================ Section views ============================ */

function SectionView(props) {
  const { role, section } = props;
  if (section === 'dashboard') return <Overview {...props} />;
  if (section === 'report-hazard') return <div className="dash-in"><ReportForm /></div>;
  if (section === 'notifications') return <NotificationsView {...props} />;
  if (section === 'profile') return <ProfileView {...props} />;
  if (section === 'help') return <HelpView />;
  if (section === 'saved-locations') return <SavedLocations {...props} />;
  if (section === 'nearby-hazards') return <Nearby {...props} />;
  if (section === 'safety-map') return <MapView {...props} />;
  if (section === 'analytics') return <AnalyticsView {...props} />;
  if (['activity-logs', 'audit-logs'].includes(section)) return <LogsView {...props} />;
  if (['teams', 'field-teams'].includes(section)) return <TeamsView {...props} />;
  if (section === 'areas') return <AreasView {...props} />;
  if (section === 'categories') return <CategoriesView {...props} />;
  if (['users', 'citizens', 'authorities'].includes(section)) return <UsersView {...props} />;
  if (['integrations', 'ai-settings', 'system-settings'].includes(section)) return <SettingsView {...props} />;
  return <ReportsSection {...props} />;
}

function Overview({ role, user, reports, allReports, teams, notifications, analytics, reload }) {
  const open = allReports.filter((r) => !['Resolved', 'Rejected', 'Duplicate'].includes(r.status));
  const mine = reports;
  const count = (list, statuses) => list.filter((r) => statuses.includes(r.status)).length;

  const kpis = role === 'citizen' ? [
    ['faClipboardList', 'Total Reports', mine.length, 'Reports you submitted'],
    ['faClock', 'Pending', count(mine, ['Submitted']), 'Awaiting authority review'],
    ['faEye', 'Under Review', count(mine, ['Under Review', 'Verified']), 'Being verified'],
    ['faScrewdriverWrench', 'In Progress', count(mine, ['Assigned', 'In Progress', 'Work Completed', 'Awaiting Verification']), 'Field work underway'],
    ['faCircleCheck', 'Verified Resolved', count(mine, ['Resolved']), 'Confirmed fixed'],
    ['faTriangleExclamation', 'Open in Karachi', open.length, 'Across all areas'],
    ['faBell', 'Unread Alerts', notifications.filter((n) => !n.read).length, 'Status updates for you'],
    ['faCity', 'Areas Covered', new Set(allReports.map((r) => r.area)).size, 'With reported hazards'],
  ] : role === 'field-team' ? [
    ['faListCheck', 'Assigned to My Team', mine.length, teams.find((t) => t._id === user.teamId)?.name || 'Your team'],
    ['faCalendarDays', 'Active Tasks', count(mine, ['Assigned', 'In Progress', 'Reopened', 'On Hold']), 'Need field action'],
    ['faScrewdriverWrench', 'In Progress', count(mine, ['In Progress']), 'Work started on site'],
    ['faShieldHalved', 'Awaiting Verification', count(mine, ['Awaiting Verification', 'Work Completed']), 'Proof submitted'],
    ['faCircleCheck', 'Verified Resolved', count(mine, ['Resolved']), 'Approved by authority'],
    ['faFlag', 'Critical / High', mine.filter((r) => ['Critical', 'High'].includes(r.priority)).length, 'Priority assignments'],
    ['faBell', 'Unread Alerts', notifications.filter((n) => !n.read).length, 'Assignment updates'],
    ['faTriangleExclamation', 'Open in Karachi', open.length, 'City-wide platform total'],
  ] : [
    ['faClipboardList', 'Total Reports', allReports.length, 'All platform records'],
    ['faClock', 'Pending Review', count(allReports, ['Submitted', 'Under Review']), 'Need authority action'],
    ['faFlag', 'Critical Open', open.filter((r) => r.priority === 'Critical').length, 'Highest priority'],
    ['faScrewdriverWrench', 'In Progress', count(allReports, ['Assigned', 'In Progress']), 'With field teams'],
    ['faShieldHalved', 'Awaiting Verification', count(allReports, ['Awaiting Verification', 'Work Completed']), 'Proof to verify'],
    ['faCircleCheck', 'Verified Resolved', count(allReports, ['Resolved']), 'Confirmed resolutions'],
    ['faUsers', 'Field Teams', teams.length, 'Active response teams'],
    ['faBell', 'Unread Alerts', notifications.filter((n) => !n.read).length, 'For your account'],
  ];

  return (
    <div className="space-y-6">
      <section className="dash-in relative overflow-hidden rounded-[28px] border border-line bg-charcoal p-6 shadow-premium sm:p-8">
        <div className="crimson-glow pointer-events-none absolute inset-0" />
        <div className="relative flex flex-wrap items-center justify-between gap-5">
          <div>
            <p className="eyebrow"><Icon name="faShieldHalved" /> {ROLE_LABELS[role]} Portal</p>
            <h3 className="mt-3 font-display text-2xl font-bold text-white sm:text-3xl">
              Assalam-o-Alaikum, {user.name.split(' ')[0]}.
            </h3>
            <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted">
              {role === 'citizen' && 'Report hazards, track verified repairs and see dangerous locations near you.'}
              {role === 'authority' && 'Review citizen reports, verify evidence, assign field teams and approve only proven resolutions.'}
              {role === 'field-team' && 'Accept assignments, document before/after evidence and submit completion for verification.'}
              {role === 'admin' && 'Govern users, roles, categories, integrations and the full reporting-to-resolution pipeline.'}
            </p>
          </div>
          {role === 'citizen' && <Link href="/citizen/report-hazard" className="btn-primary"><Icon name="faTriangleExclamation" /> Report a Hazard</Link>}
          {role === 'authority' && <Link href="/authority/priority-queue" className="btn-primary"><Icon name="faFlag" /> Priority Queue</Link>}
          {role === 'field-team' && <Link href="/field-team/today" className="btn-primary"><Icon name="faCalendarDays" /> Today&apos;s Tasks</Link>}
          {role === 'admin' && <Link href="/admin/analytics" className="btn-primary"><Icon name="faChartLine" /> View Analytics</Link>}
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map(([icon, label, value, hint], i) => (
          <div key={label} className="dash-in"><Kpi icon={icon} label={label} value={value} hint={hint} accent={i === 0} /></div>
        ))}
      </div>

      {analytics && (
        <div className="grid gap-5 xl:grid-cols-2">
          <div className="dash-in"><ChartCard title="Reports by Category" subtitle="Real platform records"><CategoryBar data={analytics.byCategory} /></ChartCard></div>
          <div className="dash-in"><ChartCard title="Monthly Trend" subtitle="Submitted vs verified resolved"><MonthlyArea data={analytics.monthly} /></ChartCard></div>
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <section className="dash-in min-w-0">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-white">
              {role === 'citizen' ? 'Your Recent Reports' : role === 'field-team' ? 'Your Assignments' : 'Recent Reports'}
            </h3>
            <Link href={`${BASE[role]}/${role === 'citizen' ? 'my-reports' : role === 'field-team' ? 'assignments' : 'reports'}`}
              className="text-sm font-bold text-bright hover:text-white">View all →</Link>
          </div>
          <ReportsTable reports={(role === 'citizen' || role === 'field-team' ? mine : allReports).slice(0, 6)}
            user={user} teams={teams} onChanged={reload} showReporter={role !== 'citizen'} />
        </section>
        <section className="card dash-in h-fit min-w-0 p-5 sm:p-6">
          <h3 className="font-display text-lg font-bold text-white">Recent Activity</h3>
          <ul className="mt-4 space-y-3">
            {notifications.slice(0, 6).map((n) => (
              <li key={n._id} className="flex gap-3">
                <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${n.read ? 'bg-deep text-muted' : 'bg-crimson/15 text-bright'}`}>
                  <Icon name="faBell" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-white">{n.title}</span>
                  <span className="block text-xs leading-relaxed text-muted">{n.body}</span>
                  <span className="text-[11px] text-muted">{timeAgo(n.createdAt)}</span>
                </span>
              </li>
            ))}
            {notifications.length === 0 && <li className="text-sm text-muted">No activity yet. Updates will appear here.</li>}
          </ul>
          {(role === 'citizen' || role === 'authority') && (
            <Link href={role === 'citizen' ? '/citizen/safety-map' : '/safety-map'} className="btn-secondary mt-5 w-full !py-2.5">
              <Icon name="faMapLocationDot" className="text-bright" /> Open Safety Map
            </Link>
          )}
        </section>
      </div>
    </div>
  );
}

function ReportsSection({ role, section, user, reports, allReports, teams, reload }) {
  let list = role === 'citizen' ? reports : role === 'field-team' ? reports : allReports;
  if (section === 'priority-queue') {
    const order = { Critical: 0, High: 1, Medium: 2, Low: 3 };
    list = [...allReports].filter((r) => !['Resolved', 'Rejected', 'Duplicate'].includes(r.status))
      .sort((a, b) => order[a.priority] - order[b.priority] || new Date(b.createdAt) - new Date(a.createdAt));
  }
  if (section === 'verification') list = allReports.filter((r) => ['Awaiting Verification', 'Work Completed'].includes(r.status));
  if (section === 'assignments' && role !== 'field-team') list = allReports.filter((r) => r.assignedTeamId);
  if (section === 'today') {
    const today = new Date().toDateString();
    list = reports.filter((r) => r.status === 'In Progress' || (r.targetDate && new Date(r.targetDate).toDateString() === today)
      || ['Assigned', 'Reopened'].includes(r.status));
  }
  if (section === 'completed') list = reports.filter((r) => ['Resolved', 'Awaiting Verification', 'Work Completed'].includes(r.status));
  if (section === 'task') {
    const active = reports.find((r) => ['In Progress', 'Assigned', 'Reopened'].includes(r.status)) || reports[0];
    if (!active) return <EmptyState icon="faScrewdriverWrench" title="No active task" body="Your team has no current assignment. New assignments from the authority will appear here with full details." />;
    return (
      <div className="dash-in space-y-5">
        <div className="card flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
          <div>
            <p className="eyebrow"><Icon name="faScrewdriverWrench" /> Current Assignment</p>
            <h3 className="mt-2.5 font-display text-xl font-bold text-white">{active.title}</h3>
            <p className="mt-1 text-sm text-muted">{active.reportId} · {active.area} · {active.street}</p>
          </div>
          <div className="flex gap-2"><StatusBadge status={active.status} /><PriorityBadge value={active.priority} /></div>
        </div>
        <SafetyMap reports={[active]} height="360px" center={[active.lat, active.lng]} zoom={15} />
        <ReportsTable reports={[active]} user={user} teams={teams} onChanged={reload} />
      </div>
    );
  }
  return (
    <div className="dash-in space-y-4">
      {section === 'verification' && (
        <p className="rounded-3xl border border-crimson/40 bg-crimson/8 px-5 py-4 text-sm leading-relaxed text-soft">
          <Icon name="faShieldHalved" className="mr-2 text-bright" />
          Inspect completion evidence carefully. Approving marks the hazard <b className="text-white">Verified Resolved</b> for citizens;
          reopening sends it back with your reason.
        </p>
      )}
      <ReportsTable reports={list} user={user} teams={teams} onChanged={reload} showReporter={role !== 'citizen'} />
    </div>
  );
}

function NotificationsView({ notifications, reload }) {
  const { toast } = useToast();
  const mark = async (id) => {
    try {
      const data = await apiFetch('/api/notifications', { method: 'PATCH', body: JSON.stringify(id ? { id } : { all: true }) });
      toast(data.message);
      reload();
    } catch (err) { toast(err.message, 'error'); }
  };
  return (
    <div className="dash-in card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-lg font-bold text-white">
          {notifications.filter((n) => !n.read).length} unread · {notifications.length} total
        </h3>
        <button type="button" className="btn-secondary !py-2.5" onClick={() => mark(null)}>
          <Icon name="faCircleCheck" className="text-bright" /> Mark all read
        </button>
      </div>
      <ul className="mt-5 divide-y divide-line">
        {notifications.map((n) => (
          <li key={n._id} className="flex flex-wrap items-start gap-4 py-4">
            <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${n.read ? 'bg-deep text-muted' : 'bg-crimson text-white shadow-crimson'}`}>
              <Icon name="faBell" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold text-white">{n.title}</span>
              <span className="mt-0.5 block text-sm leading-relaxed text-muted">{n.body}</span>
              <span className="text-xs text-muted">{formatDate(n.createdAt)} · {timeAgo(n.createdAt)}</span>
            </span>
            {!n.read && (
              <button type="button" className="btn-secondary !px-4 !py-2 !text-xs" onClick={() => mark(n._id)}>Mark read</button>
            )}
          </li>
        ))}
        {notifications.length === 0 && (
          <li className="py-4"><EmptyState icon="faBell" title="No notifications" body="Report and assignment updates will appear here as soon as they happen." /></li>
        )}
      </ul>
      <p className="mt-4 text-xs text-muted">Email and Web Push delivery activate only when configured by the administrator — in-app notifications are always real.</p>
    </div>
  );
}

function ProfileView({ user, reload }) {
  const { toast } = useToast();
  const [form, setForm] = useState({ name: user.name, phone: user.phone || '', area: user.area || 'Clifton' });
  const [busy, setBusy] = useState(false);
  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const data = await apiFetch('/api/auth/me', { method: 'PATCH', body: JSON.stringify(form) });
      toast(data.message);
      reload();
    } catch (err) { toast(err.message, 'error'); } finally { setBusy(false); }
  };
  return (
    <div className="dash-in grid gap-5 lg:grid-cols-[1fr_1.4fr]">
      <section className="card h-fit p-6 text-center">
        <span className="mx-auto flex h-24 w-24 items-center justify-center rounded-[28px] bg-crimson font-display text-4xl font-bold text-white shadow-crimson">
          {user.name.charAt(0)}
        </span>
        <h3 className="mt-4 font-display text-xl font-bold text-white">{user.name}</h3>
        <p className="text-sm text-muted">{user.email}</p>
        <p className="mt-3 inline-flex rounded-full border border-crimson/45 bg-crimson/10 px-3.5 py-1.5 font-heading text-xs font-bold uppercase tracking-wider text-bright">
          {ROLE_LABELS[user.role]}
        </p>
        <dl className="mt-6 space-y-2.5 text-left text-sm">
          <div className="flex justify-between"><dt className="text-muted">Account status</dt><dd className="font-semibold capitalize text-white">{user.status}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Email verified</dt><dd className="font-semibold text-white">{user.emailVerified ? 'Yes' : 'Not yet'}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Member since</dt><dd className="font-semibold text-white">{formatDate(user.createdAt)}</dd></div>
        </dl>
      </section>
      <form onSubmit={save} className="card h-fit p-6">
        <h3 className="font-display text-lg font-bold text-white">Edit Profile</h3>
        <div className="mt-5 space-y-4">
          <div>
            <label className="label" htmlFor="profile-name">Full name</label>
            <input id="profile-name" className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div>
            <label className="label" htmlFor="profile-phone">Phone</label>
            <input id="profile-phone" className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+92 3xx xxxxxxx" />
          </div>
          <div>
            <label className="label" htmlFor="profile-area">Home area</label>
            <select id="profile-area" className="input" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })}>
              {AREAS.map((a) => <option key={a.name}>{a.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="profile-email">Email (sign-in ID)</label>
            <input id="profile-email" className="input" value={user.email} disabled />
          </div>
        </div>
        <button type="submit" disabled={busy} className="btn-primary mt-6">
          {busy ? <><span className="spinner" /> Saving…</> : <><Icon name="faCircleCheck" /> Save Profile</>}
        </button>
      </form>
    </div>
  );
}

function HelpView() {
  const faqs = [
    ['How do I report a hazard?', 'Open Report a Hazard, choose a category, pin the exact location, add photo evidence and submit. You receive a unique SRK report ID instantly.'],
    ['What happens after I submit?', 'The municipal authority reviews and verifies your report, assigns a field team with a target date, and the team uploads before/after evidence. Resolution is only marked verified after authority inspection.'],
    ['Why was my report marked duplicate?', 'Another open report already covers the same hazard nearby. Linking duplicates helps authorities prioritise the original instead of splitting effort.'],
    ['Can I reopen a resolved report?', 'Yes. Open the report in My Reports, explain why the hazard is still present, and reopen it. The authority and field team are notified.'],
    ['Is my personal information public?', 'No. Public maps and reports never show your email or phone. Only authorised authority and assigned field teams see report details needed for resolution.'],
    ['Does SafeRoute guarantee a safe route?', 'Never. Route assistance shows known reported hazards near a path. Unreported dangers may exist — always follow official signs and drive carefully.'],
  ];
  const [open, setOpen] = useState(0);
  return (
    <div className="dash-in grid gap-5 lg:grid-cols-[1.5fr_1fr]">
      <section className="card h-fit p-6">
        <h3 className="font-display text-lg font-bold text-white">Frequently Asked Questions</h3>
        <div className="mt-4 divide-y divide-line">
          {faqs.map(([q, a], i) => (
            <div key={q}>
              <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}
                className="flex w-full items-center justify-between gap-4 py-4 text-left font-heading text-sm font-bold text-white">
                {q}
                <Icon name="faChevronDown" className={`shrink-0 text-bright transition-transform duration-300 ${open === i ? 'rotate-180' : ''}`} />
              </button>
              {open === i && <p className="pb-4 text-sm leading-relaxed text-muted">{a}</p>}
            </div>
          ))}
        </div>
      </section>
      <section className="card h-fit p-6">
        <h3 className="font-display text-lg font-bold text-white">Still need help?</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">Contact the SafeRoute team — messages are saved and shown to administrators.</p>
        <Link href="/contact" className="btn-primary mt-5 w-full"><Icon name="faEnvelope" /> Contact SafeRoute</Link>
        <Link href="/how-it-works" className="btn-secondary mt-3 w-full">How It Works</Link>
      </section>
    </div>
  );
}

function SavedLocations() {
  const { toast } = useToast();
  const [locations, setLocations] = useState([]);
  const [form, setForm] = useState({ label: '', area: 'Clifton', note: '' });
  const [pin, setPin] = useState({ lat: 24.8138, lng: 67.03 });
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    try { setLocations((await apiFetch('/api/saved-locations')).locations); }
    catch (err) { toast(err.message, 'error'); }
  }, [toast]);
  useEffect(() => { load(); }, [load]);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const data = await apiFetch('/api/saved-locations', {
        method: 'POST', body: JSON.stringify({ ...form, ...pin }),
      });
      toast(data.message);
      setForm({ label: '', area: 'Clifton', note: '' });
      load();
    } catch (err) { toast(err.message, 'error'); } finally { setBusy(false); }
  };
  const remove = async (loc) => {
    try {
      const data = await apiFetch(`/api/saved-locations?id=${loc._id}`, { method: 'DELETE' });
      toast(data.message);
      load();
    } catch (err) { toast(err.message, 'error'); }
  };

  return (
    <div className="dash-in grid gap-5 lg:grid-cols-[1.2fr_1fr]">
      <div className="space-y-5">
        <SafetyMap reports={[]} height="380px" pin={pin} onPin={(p) => { setPin(p); toast(`Pinned ${p.lat}, ${p.lng}.`); }} />
        <form onSubmit={save} className="card p-6">
          <h3 className="font-display text-lg font-bold text-white">Save a Location</h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="loc-label">Label *</label>
              <input id="loc-label" className="input" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} placeholder="Home, Office, University…" required />
            </div>
            <div>
              <label className="label" htmlFor="loc-area">Area</label>
              <select id="loc-area" className="input" value={form.area} onChange={(e) => {
                setForm({ ...form, area: e.target.value });
                const a = AREAS.find((x) => x.name === e.target.value);
                if (a) setPin({ lat: a.lat, lng: a.lng });
              }}>
                {AREAS.map((a) => <option key={a.name}>{a.name}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="loc-note">Note</label>
              <input id="loc-note" className="input" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="Daily commute start" />
            </div>
          </div>
          <p className="mt-3 text-xs text-muted">Pinned: {pin.lat}, {pin.lng} — tap the map to adjust.</p>
          <button type="submit" disabled={busy} className="btn-primary mt-4">
            {busy ? <><span className="spinner" /> Saving…</> : <><Icon name="faBookmark" /> Save Location</>}
          </button>
        </form>
      </div>
      <section className="card h-fit p-6">
        <h3 className="font-display text-lg font-bold text-white">Your Saved Places ({locations.length})</h3>
        <ul className="mt-4 space-y-3">
          {locations.map((loc) => (
            <li key={loc._id} className="flex items-start gap-3 rounded-2xl border border-line bg-onyx p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-crimson/12 text-bright"><Icon name="faBookmark" /></span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-white">{loc.label}</span>
                <span className="block text-xs text-muted">{loc.area} · {loc.lat}, {loc.lng}{loc.note ? ` · ${loc.note}` : ''}</span>
              </span>
              <button type="button" aria-label={`Delete ${loc.label}`} onClick={() => remove(loc)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line text-muted transition hover:border-crimson hover:text-bright">
                <Icon name="faXmark" />
              </button>
            </li>
          ))}
          {locations.length === 0 && <li><EmptyState icon="faBookmark" title="No saved locations" body="Save home, office or school so nearby hazards and routes start from the places that matter." /></li>}
        </ul>
      </section>
    </div>
  );
}

function Nearby({ user, allReports, teams, reload }) {
  const { toast } = useToast();
  const [origin, setOrigin] = useState(() => {
    const a = AREAS.find((x) => x.name === user.area) || AREAS[0];
    return { label: user.area || a.name, lat: a.lat, lng: a.lng };
  });
  const [selected, setSelected] = useState(null);
  const dist = (r) => {
    const R = 6371;
    const dLat = ((r.lat - origin.lat) * Math.PI) / 180;
    const dLng = ((r.lng - origin.lng) * Math.PI) / 180;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(origin.lat * Math.PI / 180) * Math.cos(r.lat * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(a));
  };
  const nearby = useMemo(() => allReports
    .filter((r) => !['Resolved', 'Rejected', 'Duplicate'].includes(r.status))
    .map((r) => ({ ...r, distanceKm: +dist(r).toFixed(2) }))
    .sort((a, b) => a.distanceKm - b.distanceKm), [allReports, origin]); // eslint-disable-line react-hooks/exhaustive-deps

  const locate = () => {
    if (!navigator.geolocation) { toast('Geolocation is not available in this browser.', 'error'); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => { setOrigin({ label: 'Your GPS location', lat: pos.coords.latitude, lng: pos.coords.longitude }); toast('Nearby hazards updated from your GPS location.'); },
      () => toast('Location permission denied — showing hazards near your home area instead.', 'warning'),
    );
  };

  return (
    <div className="dash-in space-y-5">
      <div className="card flex flex-wrap items-end gap-3 p-5 sm:p-6">
        <div className="min-w-[200px] flex-1">
          <label className="label" htmlFor="nearby-area">Measure distance from</label>
          <select id="nearby-area" className="input" value={origin.label}
            onChange={(e) => {
              const a = AREAS.find((x) => x.name === e.target.value);
              if (a) { setOrigin({ label: a.name, lat: a.lat, lng: a.lng }); toast(`Showing hazards nearest to ${a.name}.`); }
            }}>
            {AREAS.map((a) => <option key={a.name}>{a.name}</option>)}
          </select>
        </div>
        <button type="button" className="btn-primary !py-3.5" onClick={locate}><Icon name="faLocationDot" /> Use My GPS</button>
      </div>
      <SafetyMap reports={nearby.slice(0, 30)} height="420px" center={[origin.lat, origin.lng]} zoom={13} />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {nearby.slice(0, 9).map((r) => (
          <button key={r._id} type="button" onClick={() => setSelected(r)}
            className="card p-5 text-left transition hover:-translate-y-1 hover:border-crimson/60">
            <p className="font-heading text-[11px] font-bold tracking-wider text-bright">{r.reportId} · {r.distanceKm} km away</p>
            <h4 className="mt-1.5 font-display font-bold leading-snug text-white">{r.title}</h4>
            <p className="mt-1 text-xs text-muted">{categoryName(r.category)} · {r.area} · {r.street}</p>
            <span className="mt-3 flex gap-2"><StatusBadge status={r.status} /><PriorityBadge value={r.priority} /></span>
          </button>
        ))}
      </div>
      {nearby.length === 0 && <EmptyState icon="faCircleCheck" title="No open hazards nearby" body="There are no open reported hazards in the platform right now. Stay alert — unreported hazards may still exist." />}
      <ReportDetail report={selected} user={user} teams={teams} onClose={() => setSelected(null)} onChanged={reload} />
    </div>
  );
}

function MapView({ allReports }) {
  const [tab, setTab] = useState('map');
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('all');
  const [severity, setSeverity] = useState('all');
  const [area, setArea] = useState('all');
  const filtered = allReports.filter((r) =>
    (category === 'all' || r.category === category)
    && (status === 'all' || r.status === status)
    && (severity === 'all' || r.severity === severity)
    && (area === 'all' || r.area === area));
  return (
    <div className="dash-in space-y-5">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Map views">
        {[['map', 'Safety Map', 'faMapLocationDot'], ['route', 'Safe Route Assistance', 'faRoute']].map(([id, label, icon]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
            className={tab === id ? 'btn-primary !py-2.5' : 'btn-secondary !py-2.5'}>
            <Icon name={icon} /> {label}
          </button>
        ))}
      </div>
      {tab === 'map' ? (
        <>
          <div className="card flex flex-wrap gap-3 p-4">
            <select aria-label="Category filter" className="input !w-auto flex-1 min-w-[160px]" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="all">All categories</option>
              {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
            <select aria-label="Status filter" className="input !w-auto flex-1 min-w-[150px]" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="all">All statuses</option>
              {['Submitted', 'Under Review', 'Verified', 'Assigned', 'In Progress', 'Awaiting Verification', 'Resolved', 'Reopened', 'On Hold'].map((s) => <option key={s}>{s}</option>)}
            </select>
            <select aria-label="Severity filter" className="input !w-auto flex-1 min-w-[130px]" value={severity} onChange={(e) => setSeverity(e.target.value)}>
              <option value="all">All severities</option>
              {['Critical', 'High', 'Medium', 'Low'].map((s) => <option key={s}>{s}</option>)}
            </select>
            <select aria-label="Area filter" className="input !w-auto flex-1 min-w-[150px]" value={area} onChange={(e) => setArea(e.target.value)}>
              <option value="all">All areas</option>
              {AREAS.map((a) => <option key={a.name}>{a.name}</option>)}
            </select>
          </div>
          <p className="text-sm text-muted">Showing <b className="text-white">{filtered.length}</b> reported hazards. Red zones summarise open reports by area — community data, not official closures.</p>
          <SafetyMap reports={filtered} height="560px" />
        </>
      ) : (
        <RoutePlanner reports={allReports} />
      )}
    </div>
  );
}

function AnalyticsView({ analytics, reload }) {
  const { toast } = useToast();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [data, setData] = useState(analytics);
  const [busy, setBusy] = useState(false);
  useEffect(() => setData(analytics), [analytics]);

  const apply = async () => {
    setBusy(true);
    try {
      const qs = new URLSearchParams();
      if (from) qs.set('from', from);
      if (to) qs.set('to', to);
      setData(await apiFetch(`/api/analytics?${qs}`));
      toast('Analytics updated for the selected date range.');
    } catch (err) { toast(err.message, 'error'); } finally { setBusy(false); }
  };

  if (!data) return <SkeletonCards />;
  const s = data.stats;
  return (
    <div className="dash-in space-y-5">
      <div className="no-print card flex flex-wrap items-end gap-3 p-5">
        <div>
          <label className="label" htmlFor="analytics-from">From</label>
          <input id="analytics-from" type="date" className="input" value={from} onChange={(e) => setFrom(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="analytics-to">To</label>
          <input id="analytics-to" type="date" className="input" value={to} onChange={(e) => setTo(e.target.value)} />
        </div>
        <button type="button" className="btn-primary !py-3" disabled={busy} onClick={apply}>
          {busy ? <span className="spinner" /> : <Icon name="faFilter" />} Apply Filters
        </button>
        <a href="/api/analytics?format=csv" className="btn-secondary !py-3" onClick={() => toast('CSV export downloading…')}>
          <Icon name="faDownload" className="text-bright" /> Export CSV
        </a>
        <button type="button" className="btn-secondary !py-3" onClick={() => { toast('Opening print view…'); setTimeout(() => window.print(), 350); }}>
          <Icon name="faPrint" className="text-bright" /> Print Report
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi icon="faClipboardList" label="Total Reports" value={s.totalReports} accent />
        <Kpi icon="faCircleCheck" label="Resolution Rate" value={`${s.resolutionRate}%`} hint={`${s.resolvedReports} verified resolved`} />
        <Kpi icon="faClock" label="Avg Resolution" value={s.avgResolutionDays === null ? '—' : `${s.avgResolutionDays}d`} hint="Submission → verified resolved" />
        <Kpi icon="faGaugeHigh" label="Avg First Response" value={s.avgResponseHours === null ? '—' : `${s.avgResponseHours}h`} hint="Submission → first status change" />
        <Kpi icon="faFlag" label="Critical Open" value={s.criticalOpen} />
        <Kpi icon="faTriangleExclamation" label="Pending" value={s.pending} hint="Submitted / under review" />
        <Kpi icon="faArrowsSplitUpAndLeft" label="Reopened" value={s.reopened} />
        <Kpi icon="faCity" label="Areas Covered" value={s.areasCovered} />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <ChartCard title="Reports by Category" subtitle="Which hazards citizens report most"><CategoryBar data={data.byCategory} /></ChartCard>
        <ChartCard title="Reports by Status" subtitle="Lifecycle distribution"><StatusDonut data={data.byStatus} /></ChartCard>
        <ChartCard title="Monthly Trend" subtitle="Submitted vs verified resolved"><MonthlyArea data={data.monthly} /></ChartCard>
        <ChartCard title="Reports by Area" subtitle="Geographic concentration"><AreaBar data={data.byArea} /></ChartCard>
        <ChartCard title="Severity Distribution" subtitle="Citizen severity suggestions"><SeverityLine data={data.bySeverity} /></ChartCard>
        <ChartCard title="Team Workload" subtitle="Active vs resolved per field team"><TeamWorkload data={data.teamWorkload} /></ChartCard>
      </div>
      <p className="text-xs text-muted">All figures are computed from SafeRoute database records for the selected range — no external or invented statistics.</p>
    </div>
  );
}

function LogsView() {
  const { toast } = useToast();
  const [logs, setLogs] = useState([]);
  const [history, setHistory] = useState([]);
  const [tab, setTab] = useState('audit');
  useEffect(() => {
    apiFetch('/api/audit?limit=60')
      .then((d) => { setLogs(d.logs); setHistory(d.history); })
      .catch((err) => toast(err.message, 'error'));
  }, [toast]);
  return (
    <div className="dash-in space-y-5">
      <div className="flex gap-2" role="tablist" aria-label="Log types">
        {[['audit', 'Audit Log'], ['history', 'Status History']].map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
            className={tab === id ? 'btn-primary !py-2.5' : 'btn-secondary !py-2.5'}>{label}</button>
        ))}
      </div>
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px]">
            <thead className="border-b border-line bg-onyx/60">
              <tr>
                <th className="table-head">When</th><th className="table-head">Actor</th>
                <th className="table-head">{tab === 'audit' ? 'Action' : 'Transition'}</th><th className="table-head">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {tab === 'audit' ? logs.map((l) => (
                <tr key={l._id} className="transition hover:bg-deep/60">
                  <td className="table-cell whitespace-nowrap text-muted">{timeAgo(l.createdAt)}</td>
                  <td className="table-cell font-semibold text-white">{l.actorName}</td>
                  <td className="table-cell"><span className="rounded-full border border-crimson/40 bg-crimson/10 px-2.5 py-1 font-heading text-[11px] font-bold text-bright">{l.action}</span></td>
                  <td className="table-cell text-muted">{l.entity} {l.entityId} — {l.detail}</td>
                </tr>
              )) : history.map((h) => (
                <tr key={h._id} className="transition hover:bg-deep/60">
                  <td className="table-cell whitespace-nowrap text-muted">{timeAgo(h.at)}</td>
                  <td className="table-cell font-semibold text-white">{h.byName}</td>
                  <td className="table-cell text-soft">{h.reportCode}: {h.from || '—'} → <b className="text-white">{h.to}</b></td>
                  <td className="table-cell text-muted">{h.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {((tab === 'audit' && logs.length === 0) || (tab === 'history' && history.length === 0)) && (
          <div className="p-5"><EmptyState icon="faScroll" title="No log entries yet" body="Workflow and administration actions will be recorded here with actor and timestamp." /></div>
        )}
      </div>
    </div>
  );
}

function TeamsView({ role, teams, reload }) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', areas: '' });
  const [busy, setBusy] = useState(false);
  const create = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const data = await apiFetch('/api/teams', {
        method: 'POST',
        body: JSON.stringify({ name: form.name, phone: form.phone, areas: form.areas.split(',').map((s) => s.trim()).filter(Boolean) }),
      });
      toast(data.message);
      setOpen(false);
      setForm({ name: '', phone: '', areas: '' });
      reload();
    } catch (err) { toast(err.message, 'error'); } finally { setBusy(false); }
  };
  return (
    <div className="dash-in space-y-5">
      {role === 'admin' && (
        <div className="flex justify-end">
          <button type="button" className="btn-primary" onClick={() => setOpen(true)}><Icon name="faPlus" /> Create Field Team</button>
        </div>
      )}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {teams.map((t) => (
          <article key={t._id} className="card p-6 transition hover:-translate-y-1 hover:border-crimson/60">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-crimson/12 text-lg text-bright"><Icon name="faScrewdriverWrench" /></span>
            <h3 className="mt-4 font-display text-lg font-bold text-white">{t.name}</h3>
            <p className="mt-1 text-sm text-muted">Lead: <b className="text-soft">{t.leadName}</b>{t.phone ? ` · ${t.phone}` : ''}</p>
            <p className="mt-3 text-xs leading-relaxed text-muted"><b className="text-soft">Coverage:</b> {t.areas?.join(', ') || '—'}</p>
            <p className="mt-1.5 text-xs leading-relaxed text-muted"><b className="text-soft">Specialties:</b> {(t.specialties || []).map(categoryName).join(', ') || '—'}</p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-line bg-onyx px-4 py-3 text-center">
                <p className="font-display text-2xl font-bold text-bright">{t.activeAssignments}</p>
                <p className="font-heading text-[10px] font-bold uppercase tracking-wider text-muted">Active</p>
              </div>
              <div className="rounded-2xl border border-line bg-onyx px-4 py-3 text-center">
                <p className="font-display text-2xl font-bold text-white">{t.resolved}</p>
                <p className="font-heading text-[10px] font-bold uppercase tracking-wider text-muted">Resolved</p>
              </div>
            </div>
          </article>
        ))}
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title="Create Field Team">
        <form onSubmit={create} className="space-y-4">
          <div><label className="label" htmlFor="team-name">Team name *</label>
            <input id="team-name" className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="North Response Team" required /></div>
          <div><label className="label" htmlFor="team-phone">Contact phone</label>
            <input id="team-phone" className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+92 3xx xxxxxxx" /></div>
          <div><label className="label" htmlFor="team-areas">Coverage areas (comma separated)</label>
            <input id="team-areas" className="input" value={form.areas} onChange={(e) => setForm({ ...form, areas: e.target.value })} placeholder="Clifton, DHA, Saddar" /></div>
          <button type="submit" disabled={busy} className="btn-primary w-full">
            {busy ? <><span className="spinner" /> Creating…</> : 'Create Team'}
          </button>
        </form>
      </Modal>
    </div>
  );
}

function AreasView({ role }) {
  const { toast } = useToast();
  const [areas, setAreas] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', lat: '24.88', lng: '67.06', description: '' });
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => {
    apiFetch('/api/areas').then((d) => setAreas(d.areas)).catch((err) => toast(err.message, 'error'));
  }, [toast]);
  useEffect(load, [load]);
  const create = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      const data = await apiFetch('/api/areas', { method: 'POST', body: JSON.stringify(form) });
      toast(data.message); setOpen(false); load();
    } catch (err) { toast(err.message, 'error'); } finally { setBusy(false); }
  };
  return (
    <div className="dash-in space-y-5">
      {role === 'admin' && <div className="flex justify-end"><button type="button" className="btn-primary" onClick={() => setOpen(true)}><Icon name="faPlus" /> Add Area</button></div>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {areas.map((a) => (
          <article key={a._id} className="card p-5 transition hover:-translate-y-1 hover:border-crimson/60">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2.5 font-display font-bold text-white"><Icon name="faLocationDot" className="text-bright" />{a.name}</h3>
              <span className="rounded-full border border-line bg-deep px-2.5 py-1 text-[11px] font-bold text-muted">{a.reportCount} reports</span>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              {[['Open', a.openCount, 'text-bright'], ['Resolved', a.resolvedCount, 'text-white'], ['Total', a.reportCount, 'text-white']].map(([label, value, cls]) => (
                <div key={label} className="rounded-2xl border border-line bg-onyx px-2 py-3">
                  <p className={`font-display text-xl font-bold ${cls}`}>{value}</p>
                  <p className="font-heading text-[10px] font-bold uppercase tracking-wider text-muted">{label}</p>
                </div>
              ))}
            </div>
            <Link href={`/safety-map?area=${encodeURIComponent(a.name)}`} className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-bright hover:text-white">
              View on safety map <Icon name="faArrowRight" className="text-xs" />
            </Link>
          </article>
        ))}
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title="Add Karachi Area">
        <form onSubmit={create} className="space-y-4">
          <div><label className="label" htmlFor="area-name">Area name *</label>
            <input id="area-name" className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label" htmlFor="area-lat">Latitude</label>
              <input id="area-lat" className="input" value={form.lat} onChange={(e) => setForm({ ...form, lat: e.target.value })} inputMode="decimal" /></div>
            <div><label className="label" htmlFor="area-lng">Longitude</label>
              <input id="area-lng" className="input" value={form.lng} onChange={(e) => setForm({ ...form, lng: e.target.value })} inputMode="decimal" /></div>
          </div>
          <div><label className="label" htmlFor="area-desc">Description</label>
            <input id="area-desc" className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <button type="submit" disabled={busy} className="btn-primary w-full">{busy ? <span className="spinner" /> : 'Add Area'}</button>
        </form>
      </Modal>
    </div>
  );
}

function CategoriesView() {
  const { toast } = useToast();
  const [categories, setCategories] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', description: '' });
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => {
    apiFetch('/api/categories').then((d) => setCategories(d.categories)).catch((err) => toast(err.message, 'error'));
  }, [toast]);
  useEffect(load, [load]);
  const create = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      const data = await apiFetch('/api/categories', { method: 'POST', body: JSON.stringify(form) });
      toast(data.message); setOpen(false); setForm({ name: '', description: '' }); load();
    } catch (err) { toast(err.message, 'error'); } finally { setBusy(false); }
  };
  const toggle = async (c) => {
    try {
      const data = await apiFetch('/api/categories', { method: 'PATCH', body: JSON.stringify({ slug: c.slug, active: !c.active }) });
      toast(data.message); load();
    } catch (err) { toast(err.message, 'error'); }
  };
  return (
    <div className="dash-in space-y-5">
      <div className="flex justify-end"><button type="button" className="btn-primary" onClick={() => setOpen(true)}><Icon name="faPlus" /> Add Category</button></div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {categories.map((c) => (
          <article key={c.slug} className={`card p-5 transition hover:-translate-y-1 ${c.active === false ? 'opacity-55' : 'hover:border-crimson/60'}`}>
            <div className="flex items-start justify-between gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-crimson/12 text-bright"><Icon name={c.icon} /></span>
              <span className="rounded-full border border-line bg-deep px-2.5 py-1 text-[11px] font-bold text-muted">{c.openCount} open · {c.reportCount} total</span>
            </div>
            <h3 className="mt-3.5 font-display font-bold text-white">{c.name}</h3>
            <p className="mt-1 text-sm leading-relaxed text-muted">{c.description}</p>
            <button type="button" onClick={() => toggle(c)} className="btn-secondary mt-4 !px-4 !py-2 !text-xs">
              {c.active === false ? 'Activate Category' : 'Deactivate Category'}
            </button>
          </article>
        ))}
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title="Add Hazard Category">
        <form onSubmit={create} className="space-y-4">
          <div><label className="label" htmlFor="cat-name">Category name *</label>
            <input id="cat-name" className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Illegal Speed Breakers" required /></div>
          <div><label className="label" htmlFor="cat-desc">Description</label>
            <textarea id="cat-desc" className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <button type="submit" disabled={busy} className="btn-primary w-full">{busy ? <span className="spinner" /> : 'Add Category'}</button>
        </form>
      </Modal>
    </div>
  );
}

function UsersView({ section, teams }) {
  const { toast } = useToast();
  const roleFilter = section === 'citizens' ? 'citizen' : section === 'authorities' ? 'authority' : 'all';
  const [users, setUsers] = useState([]);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', role: 'authority', area: 'Clifton', password: '', teamId: '' });
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => {
    apiFetch(`/api/users?role=${roleFilter}`).then((d) => setUsers(d.users)).catch((err) => toast(err.message, 'error'));
  }, [roleFilter, toast]);
  useEffect(load, [load]);

  const update = async (u, patch) => {
    try {
      const data = await apiFetch(`/api/users/${u._id}`, { method: 'PATCH', body: JSON.stringify(patch) });
      toast(data.message); load();
    } catch (err) { toast(err.message, 'error'); }
  };
  const create = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      const data = await apiFetch('/api/users', { method: 'POST', body: JSON.stringify({ ...form, teamId: form.teamId || null }) });
      toast(data.message); setOpen(false);
      setForm({ name: '', email: '', phone: '', role: 'authority', area: 'Clifton', password: '', teamId: '' });
      load();
    } catch (err) { toast(err.message, 'error'); } finally { setBusy(false); }
  };
  const filtered = users.filter((u) => `${u.name} ${u.email} ${u.area}`.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="dash-in space-y-5">
      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Icon name="faMagnifyingGlass" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
          <input aria-label="Search users" className="input !pl-11" placeholder="Search name, email or area…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <button type="button" className="btn-primary" onClick={() => setOpen(true)}><Icon name="faPlus" /> Provision Account</button>
      </div>
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px]">
            <thead className="border-b border-line bg-onyx/60">
              <tr>
                <th className="table-head">User</th><th className="table-head">Role</th>
                <th className="table-head">Area</th><th className="table-head">Status</th><th className="table-head">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.map((u) => (
                <tr key={u._id} className="transition hover:bg-deep/60">
                  <td className="table-cell">
                    <p className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-crimson/15 font-display text-sm font-bold text-bright">{u.name.charAt(0)}</span>
                      <span><b className="block text-white">{u.name}</b><span className="text-xs text-muted">{u.email}</span></span>
                    </p>
                  </td>
                  <td className="table-cell">
                    <select aria-label={`Role for ${u.name}`} className="input !w-auto !py-2 !text-xs" value={u.role}
                      onChange={(e) => update(u, { role: e.target.value })}>
                      {['citizen', 'authority', 'field-team', 'admin'].map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
                    </select>
                  </td>
                  <td className="table-cell text-muted">{u.area || '—'}</td>
                  <td className="table-cell">
                    <span className={`rounded-full border px-2.5 py-1 font-heading text-[11px] font-bold capitalize ${
                      u.status === 'active' ? 'border-white/35 bg-white/10 text-white'
                      : u.status === 'pending' ? 'border-amberwarn/50 bg-amberwarn/10 text-amberwarn'
                      : 'border-crimson/50 bg-crimson/15 text-bright'}`}>{u.status}</span>
                  </td>
                  <td className="table-cell">
                    <div className="flex flex-wrap gap-2">
                      {u.status === 'pending' && (
                        <button type="button" className="btn-primary !px-3.5 !py-2 !text-xs" onClick={() => update(u, { status: 'active' })}>Approve</button>
                      )}
                      {u.status === 'active' && (
                        <button type="button" className="btn-secondary !px-3.5 !py-2 !text-xs" onClick={() => update(u, { status: 'suspended' })}>Suspend</button>
                      )}
                      {u.status === 'suspended' && (
                        <button type="button" className="btn-secondary !px-3.5 !py-2 !text-xs" onClick={() => update(u, { status: 'active' })}>Reactivate</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && <div className="p-5"><EmptyState icon="faUsers" title="No users found" body="No accounts match this view or search." /></div>}
      </div>
      <p className="text-xs text-muted">Public registration only creates Citizens. Authority and Field Team accounts are provisioned here by the Super Admin.</p>

      <Modal open={open} onClose={() => setOpen(false)} title="Provision Account">
        <form onSubmit={create} className="space-y-4">
          <div><label className="label" htmlFor="new-name">Full name *</label>
            <input id="new-name" className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
          <div><label className="label" htmlFor="new-email">Email *</label>
            <input id="new-email" type="email" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label" htmlFor="new-role">Role</label>
              <select id="new-role" className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                {['citizen', 'authority', 'field-team', 'admin'].map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
              </select></div>
            <div><label className="label" htmlFor="new-area">Area</label>
              <select id="new-area" className="input" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })}>
                {AREAS.map((a) => <option key={a.name}>{a.name}</option>)}
              </select></div>
          </div>
          {form.role === 'field-team' && (
            <div><label className="label" htmlFor="new-team">Field team</label>
              <select id="new-team" className="input" value={form.teamId} onChange={(e) => setForm({ ...form, teamId: e.target.value })}>
                <option value="">Select team…</option>
                {teams.map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}
              </select></div>
          )}
          <div><label className="label" htmlFor="new-phone">Phone</label>
            <input id="new-phone" className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
          <div><label className="label" htmlFor="new-password">Temporary password *</label>
            <input id="new-password" type="password" className="input" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={8} />
            <p className="mt-1.5 text-xs text-muted">Share securely; the user should change it after first sign-in.</p></div>
          <button type="submit" disabled={busy} className="btn-primary w-full">
            {busy ? <><span className="spinner" /> Creating…</> : 'Create Account'}
          </button>
        </form>
      </Modal>
    </div>
  );
}

function SettingsView({ section }) {
  const { toast } = useToast();
  const [data, setData] = useState(null);
  const [platform, setPlatform] = useState({ name: 'SafeRoute Karachi', tagline: 'Report. Respond. Protect.', maintenance: false });
  const [aiForm, setAiForm] = useState({ enabled: true, model: 'openai/gpt-4o-mini' });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    apiFetch('/api/admin/settings').then((d) => {
      setData(d);
      const p = d.settings.find((s) => s.key === 'platform')?.value;
      const a = d.settings.find((s) => s.key === 'ai')?.value;
      if (p) setPlatform(p);
      if (a) setAiForm({ enabled: a.enabled !== false, model: a.model || 'openai/gpt-4o-mini' });
    }).catch((err) => toast(err.message, 'error'));
  }, [toast]);

  const save = async (key, value) => {
    setBusy(true);
    try {
      const d = await apiFetch('/api/admin/settings', { method: 'PATCH', body: JSON.stringify({ key, value }) });
      toast(d.message);
    } catch (err) { toast(err.message, 'error'); } finally { setBusy(false); }
  };

  if (!data) return <SkeletonCards count={3} />;

  if (section === 'integrations') {
    return (
      <div className="dash-in grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Object.entries(data.integrations).map(([key, info]) => (
          <article key={key} className="card p-6">
            <div className="flex items-start justify-between gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-crimson/12 text-bright"><Icon name="faPlug" /></span>
              <span className={`rounded-full border px-2.5 py-1 font-heading text-[11px] font-bold ${
                info.configured ? 'border-white/35 bg-white/10 text-white' : 'border-amberwarn/50 bg-amberwarn/10 text-amberwarn'}`}>
                {info.configured ? 'Configured' : 'Not configured'}
              </span>
            </div>
            <h3 className="mt-4 font-display font-bold capitalize text-white">{key}</h3>
            <p className="mt-1 text-sm leading-relaxed text-muted">{info.label}{info.model ? ` · ${info.model}` : ''}</p>
            {!info.configured && <p className="mt-2 text-xs text-muted">Set the environment variable in Vercel / .env.local, then redeploy. The UI shows an honest configuration state until then.</p>}
          </article>
        ))}
      </div>
    );
  }

  if (section === 'ai-settings') {
    return (
      <div className="dash-in grid gap-5 lg:grid-cols-2">
        <section className="card h-fit p-6">
          <h3 className="flex items-center gap-2.5 font-display text-lg font-bold text-white"><Icon name="faRobot" className="text-bright" /> OpenRouter AI</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Status: <b className={data.integrations.openrouter.configured ? 'text-white' : 'text-amberwarn'}>
              {data.integrations.openrouter.configured ? 'Configured — real AI analysis active' : 'Not configured — basic keyword suggestions only, clearly labelled'}
            </b>
          </p>
          <div className="mt-5 space-y-4">
            <label className="flex items-center justify-between gap-4 rounded-2xl border border-line bg-onyx px-4 py-3.5">
              <span className="text-sm font-semibold text-white">AI assistance enabled</span>
              <input type="checkbox" checked={aiForm.enabled} onChange={(e) => setAiForm({ ...aiForm, enabled: e.target.checked })}
                className="h-5 w-5 accent-[#DC2626]" aria-label="AI assistance enabled" />
            </label>
            <div>
              <label className="label" htmlFor="ai-model">Preferred model</label>
              <input id="ai-model" className="input" value={aiForm.model} onChange={(e) => setAiForm({ ...aiForm, model: e.target.value })} />
              <p className="mt-1.5 text-xs text-muted">Runtime model comes from OPENROUTER_MODEL; this records the admin preference.</p>
            </div>
          </div>
          <button type="button" disabled={busy} className="btn-primary mt-6" onClick={() => save('ai', { ...aiForm, provider: 'OpenRouter' })}>
            {busy ? <span className="spinner" /> : <Icon name="faCircleCheck" />} Save AI Settings
          </button>
        </section>
        <section className="card h-fit p-6">
          <h3 className="font-display text-lg font-bold text-white">AI Guardrails</h3>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-muted">
            {[
              'AI suggests category and severity — humans decide.',
              'AI never closes complaints or certifies a location as safe.',
              'Confidence is shown only when the model provides it.',
              'Without an API key, only a labelled basic keyword classifier runs.',
              `AI analyses recorded so far: ${data.system.aiAnalyses}.`,
            ].map((line) => (
              <li key={line} className="flex gap-3"><Icon name="faShieldHalved" className="mt-1 shrink-0 text-bright" />{line}</li>
            ))}
          </ul>
        </section>
      </div>
    );
  }

  return (
    <div className="dash-in grid gap-5 lg:grid-cols-2">
      <section className="card h-fit p-6">
        <h3 className="font-display text-lg font-bold text-white">Platform Identity</h3>
        <div className="mt-5 space-y-4">
          <div><label className="label" htmlFor="platform-name">Platform name</label>
            <input id="platform-name" className="input" value={platform.name} onChange={(e) => setPlatform({ ...platform, name: e.target.value })} /></div>
          <div><label className="label" htmlFor="platform-tagline">Tagline</label>
            <input id="platform-tagline" className="input" value={platform.tagline} onChange={(e) => setPlatform({ ...platform, tagline: e.target.value })} /></div>
          <label className="flex items-center justify-between gap-4 rounded-2xl border border-line bg-onyx px-4 py-3.5">
            <span className="text-sm font-semibold text-white">Maintenance mode flag</span>
            <input type="checkbox" checked={Boolean(platform.maintenance)} onChange={(e) => setPlatform({ ...platform, maintenance: e.target.checked })}
              className="h-5 w-5 accent-[#DC2626]" aria-label="Maintenance mode" />
          </label>
        </div>
        <button type="button" disabled={busy} className="btn-primary mt-6" onClick={() => save('platform', platform)}>
          {busy ? <span className="spinner" /> : <Icon name="faCircleCheck" />} Save System Settings
        </button>
      </section>
      <section className="card h-fit p-6">
        <h3 className="flex items-center gap-2.5 font-display text-lg font-bold text-white"><Icon name="faDatabase" className="text-bright" /> System Health</h3>
        <dl className="mt-5 space-y-3 text-sm">
          {Object.entries(data.system).map(([k, v]) => (
            <div key={k} className="flex justify-between border-b border-line pb-3">
              <dt className="capitalize text-muted">{k.replace(/([A-Z])/g, ' $1')}</dt>
              <dd className="font-display font-bold text-white">{v}</dd>
            </div>
          ))}
          <div className="flex justify-between">
            <dt className="text-muted">Database</dt>
            <dd className={`font-semibold ${data.integrations.mongodb.configured ? 'text-white' : 'text-amberwarn'}`}>
              {data.integrations.mongodb.configured ? 'MongoDB Atlas configured' : 'Demo in-memory store'}
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
