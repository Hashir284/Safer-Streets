import bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';

// Seed passwords come from environment variables only — never committed.
// Unset => random unusable password (account cannot be signed into).
const seedPassword = (envName) => process.env[envName] || randomBytes(24).toString('hex');
import { AREAS, CATEGORIES, IMAGES } from './constants.js';

/**
 * DEMO SEED DATA — clearly labelled seed records so the platform is
 * demonstrable before real citizens report. Public statistics are always
 * computed from these records (never invented city-wide claims). When
 * MONGODB_URI is configured the same seed is written to Atlas once.
 */
export const DEMO_ACCOUNTS = [
  { role: 'admin', email: 'admin@saferoute.pk', password: seedPassword('SEED_ADMIN_PASSWORD'), name: 'SafeRoute Super Admin' },
  { role: 'authority', email: 'authority@saferoute.pk', password: seedPassword('SEED_AUTHORITY_PASSWORD'), name: 'Ayesha Khan — Municipal Authority' },
  { role: 'field-team', email: 'fieldteam@saferoute.pk', password: seedPassword('SEED_FIELD_TEAM_PASSWORD'), name: 'Bilal Ahmed — Field Team Lead' },
  { role: 'citizen', email: 'citizen@saferoute.pk', password: seedPassword('SEED_CITIZEN_PASSWORD'), name: 'Fatima Noor' },
];

const now = Date.now();
const daysAgo = (d, h = 0) => new Date(now - d * 864e5 - h * 36e5).toISOString();

function user(id, name, email, role, password, extra = {}) {
  return {
    _id: id, name, email, role, phone: extra.phone || '+92 300 0000000',
    passwordHash: bcrypt.hashSync(password, 10),
    status: extra.status || 'active', emailVerified: true,
    area: extra.area || 'Clifton', teamId: extra.teamId || null,
    createdAt: daysAgo(120), updatedAt: daysAgo(2),
  };
}

export function buildSeed() {
  const users = [
    user('u-admin', 'SafeRoute Super Admin', 'admin@saferoute.pk', 'admin', seedPassword('SEED_ADMIN_PASSWORD')),
    user('u-authority', 'Ayesha Khan', 'authority@saferoute.pk', 'authority', seedPassword('SEED_AUTHORITY_PASSWORD'), { area: 'Saddar' }),
    user('u-authority2', 'Omar Farooq', 'omar.authority@saferoute.pk', 'authority', seedPassword('SEED_SECONDARY_PASSWORD'), { area: 'Gulshan-e-Iqbal', status: 'pending' }),
    user('u-field', 'Bilal Ahmed', 'fieldteam@saferoute.pk', 'field-team', seedPassword('SEED_FIELD_TEAM_PASSWORD'), { teamId: 'team-central', area: 'Saddar' }),
    user('u-field2', 'Hassan Raza', 'hassan.field@saferoute.pk', 'field-team', seedPassword('SEED_SECONDARY_PASSWORD'), { teamId: 'team-east', area: 'Gulshan-e-Iqbal' }),
    user('u-field3', 'Imran Sheikh', 'imran.field@saferoute.pk', 'field-team', seedPassword('SEED_SECONDARY_PASSWORD'), { teamId: 'team-south', area: 'Clifton' }),
    user('u-citizen', 'Fatima Noor', 'citizen@saferoute.pk', 'citizen', seedPassword('SEED_CITIZEN_PASSWORD'), { area: 'Clifton' }),
    user('u-citizen2', 'Ali Hamza', 'ali.citizen@saferoute.pk', 'citizen', seedPassword('SEED_SECONDARY_PASSWORD'), { area: 'Gulshan-e-Iqbal' }),
    user('u-citizen3', 'Zainab Tariq', 'zainab.citizen@saferoute.pk', 'citizen', seedPassword('SEED_SECONDARY_PASSWORD'), { area: 'North Nazimabad' }),
    user('u-citizen4', 'Usman Ghani', 'usman.citizen@saferoute.pk', 'citizen', seedPassword('SEED_SECONDARY_PASSWORD'), { area: 'Korangi' }),
  ];

  const fieldTeams = [
    { _id: 'team-central', name: 'Central Response Team', leadUserId: 'u-field', memberIds: ['u-field'], areas: ['Saddar', 'PECHS', 'Bahadurabad', 'Shahrah-e-Faisal'], specialties: ['potholes', 'damaged-roads', 'exposed-utilities'], status: 'active', phone: '+92 321 1000001', createdAt: daysAgo(110) },
    { _id: 'team-east', name: 'East Roads Team', leadUserId: 'u-field2', memberIds: ['u-field2'], areas: ['Gulshan-e-Iqbal', 'Gulistan-e-Johar', 'Malir', 'Federal B Area'], specialties: ['broken-streetlights', 'broken-traffic-signals', 'fallen-trees'], status: 'active', phone: '+92 321 1000002', createdAt: daysAgo(105) },
    { _id: 'team-south', name: 'South Coastal Team', leadUserId: 'u-field3', memberIds: ['u-field3'], areas: ['Clifton', 'DHA', 'Korangi', 'Lyari'], specialties: ['road-flooding', 'damaged-footpaths', 'unsafe-crossings'], status: 'active', phone: '+92 321 1000003', createdAt: daysAgo(100) },
  ];

  const evidenceImg = [IMAGES.road, IMAGES.street, IMAGES.crossing, IMAGES.traffic, IMAGES.lights, IMAGES.cityNight];
  // [title, category, area, street, landmark, status, priority, severity, daysAgo, reporter, team]
  const raw = [
    ['Deep pothole near Boat Basin turn', 'potholes', 'Clifton', 'Boat Basin Road', 'Near Boat Basin food street', 'In Progress', 'High', 'High', 3, 'u-citizen', 'team-south'],
    ['Broken streetlights on Khayaban-e-Ittehad', 'broken-streetlights', 'DHA', 'Khayaban-e-Ittehad', 'Phase 6 signal', 'Assigned', 'Medium', 'Medium', 5, 'u-citizen', 'team-south'],
    ['Traffic signal stuck on red at Numaish', 'broken-traffic-signals', 'Saddar', 'M.A. Jinnah Road', 'Numaish Chowrangi', 'Verified', 'Critical', 'Critical', 1, 'u-citizen2', null],
    ['Open manhole without cover', 'exposed-utilities', 'Lyari', 'Mirza Adam Khan Road', 'Near Lyari General Hospital', 'Awaiting Verification', 'Critical', 'Critical', 8, 'u-citizen4', 'team-south'],
    ['Flooded underpass after rain', 'road-flooding', 'Gulshan-e-Iqbal', 'Rashid Minhas Road', 'NIPA underpass', 'Under Review', 'High', 'High', 1, 'u-citizen2', null],
    ['Faded zebra crossing outside school', 'unsafe-crossings', 'North Nazimabad', 'Shahrah-e-Noor Jahan', 'Near Board Office', 'Submitted', 'High', 'Medium', 0, 'u-citizen3', null],
    ['Damaged footpath forcing pedestrians on road', 'damaged-footpaths', 'PECHS', 'Tariq Road', 'Near Liberty Signal', 'Resolved', 'Medium', 'Medium', 40, 'u-citizen', 'team-central'],
    ['Construction debris blocking footpath', 'blocked-footpaths', 'Bahadurabad', 'Alamgir Road', 'Near Char Minar', 'In Progress', 'Medium', 'Medium', 6, 'u-citizen2', 'team-central'],
    ['Sunken road patch near Korangi crossing', 'damaged-roads', 'Korangi', 'Korangi Road', 'Korangi Crossing', 'Assigned', 'High', 'High', 7, 'u-citizen4', 'team-south'],
    ['Missing stop sign at blind corner', 'missing-road-signs', 'Federal B Area', 'Block 13 service road', 'Near Ayesha Manzil', 'Submitted', 'Medium', 'Medium', 2, 'u-citizen3', null],
    ['Unsafe intersection with poor visibility', 'unsafe-intersections', 'Gulistan-e-Johar', 'University Road', 'Johar Morr', 'Verified', 'High', 'High', 4, 'u-citizen2', null],
    ['Fallen tree partially blocking lane', 'fallen-trees', 'Malir', 'National Highway service road', 'Near Malir Halt', 'Resolved', 'High', 'High', 55, 'u-citizen4', 'team-east'],
    ['Exposed wires hanging over footpath', 'exposed-utilities', 'Orangi Town', 'Shahrah-e-Orangi', 'Near Orangi Town 5', 'Under Review', 'Critical', 'High', 2, 'u-citizen3', null],
    ['Pothole cluster on Shahrah-e-Faisal service lane', 'potholes', 'Shahrah-e-Faisal', 'Shahrah-e-Faisal service lane', 'Near Nursery', 'Work Completed', 'High', 'High', 12, 'u-citizen', 'team-central'],
    ['Dark stretch — multiple lights out', 'broken-streetlights', 'Gulshan-e-Iqbal', 'Abul Hasan Isphahani Road', 'Near Safari Park', 'In Progress', 'Medium', 'High', 9, 'u-citizen2', 'team-east'],
    ['Unmarked construction diversion', 'construction-zones', 'Clifton', 'Shahrah-e-Iran', 'Near Bilawal Chowrangi', 'On Hold', 'High', 'High', 15, 'u-citizen', 'team-south'],
    ['Cracked road surface near Saddar market', 'damaged-roads', 'Saddar', 'Zaibunnisa Street', 'Near Empress Market', 'Resolved', 'Low', 'Low', 70, 'u-citizen2', 'team-central'],
    ['Blocked crossing by parked vehicles', 'unsafe-crossings', 'DHA', 'Khayaban-e-Shahbaz', 'Near Shahbaz Commercial', 'Rejected', 'Low', 'Low', 20, 'u-citizen', null],
    ['Duplicate pothole report — same location', 'potholes', 'Clifton', 'Boat Basin Road', 'Boat Basin turn', 'Duplicate', 'Medium', 'High', 3, 'u-citizen2', null],
    ['Reopened: pothole repair failed within weeks', 'potholes', 'North Nazimabad', 'Hyderi Market road', 'Near Hyderi', 'Reopened', 'High', 'High', 30, 'u-citizen3', 'team-east'],
    ['Standing water hiding road damage', 'road-flooding', 'Korangi', 'Industrial Area road', 'Near Brooks Chowrangi', 'Submitted', 'Medium', 'Medium', 0, 'u-citizen4', null],
    ['Broken signal at Johar Chowrangi', 'broken-traffic-signals', 'Gulistan-e-Johar', 'Johar Chowrangi', 'Main chowrangi', 'Assigned', 'Critical', 'High', 4, 'u-citizen2', 'team-east'],
    ['Footpath encroached by stalls', 'blocked-footpaths', 'Saddar', 'Regal Chowk', 'Near Regal', 'Under Review', 'Low', 'Low', 3, 'u-citizen', null],
    ['Deep pothole near Malir Cantt gate road', 'potholes', 'Malir', 'Cantt Bazaar road', 'Near check post', 'Resolved', 'High', 'High', 85, 'u-citizen4', 'team-east'],
    ['Streetlight pole leaning dangerously', 'broken-streetlights', 'PECHS', 'Khalid Bin Waleed Road', 'Near Society Office', 'Verified', 'High', 'High', 2, 'u-citizen', null],
    ['Missing direction signs on University Road', 'missing-road-signs', 'Gulshan-e-Iqbal', 'University Road', 'Near KU gate', 'Submitted', 'Low', 'Low', 1, 'u-citizen2', null],
    ['Unsafe U-turn with no markings', 'unsafe-intersections', 'Shahrah-e-Faisal', 'Shahrah-e-Faisal', 'Near Baloch Colony bridge', 'Under Review', 'High', 'Medium', 5, 'u-citizen', null],
    ['Resolved: crossing repainted and signs restored', 'unsafe-crossings', 'Bahadurabad', 'Bahadurabad Chowrangi', 'Main crossing', 'Resolved', 'Medium', 'Medium', 95, 'u-citizen2', 'team-central'],
  ];

  const areaCoord = Object.fromEntries(AREAS.map((a) => [a.name, a]));
  const reports = raw.map((r, i) => {
    const [title, category, area, street, landmark, status, priority, severity, ago, reporterId, teamId] = r;
    const base = areaCoord[area] || { lat: 24.88, lng: 67.06 };
    const jitter = ((i * 37) % 100) / 40000 - 0.00125;
    const jitter2 = ((i * 53) % 100) / 40000 - 0.00125;
    const created = daysAgo(ago, i % 12);
    return {
      _id: `r-${i + 1}`,
      reportId: `SRK-2026-${String(1001 + i)}`,
      title, category, area, street, landmark,
      description: `${title}. Reported by a citizen through SafeRoute Karachi with photo evidence and a pinned location so the responsible team can inspect, verify and resolve it through the tracked workflow.`,
      lat: +(base.lat + jitter).toFixed(6), lng: +(base.lng + jitter2).toFixed(6),
      status, priority, severity, reporterId,
      assignedTeamId: teamId,
      targetDate: teamId ? daysAgo(ago - 7) : null,
      observedAt: created, createdAt: created, updatedAt: daysAgo(Math.max(0, ago - 1)),
      resolvedAt: status === 'Resolved' ? daysAgo(Math.max(0, ago - 6)) : null,
      reopenedCount: status === 'Reopened' ? 1 : 0,
      progress: status === 'In Progress' ? 55 : status === 'Work Completed' || status === 'Awaiting Verification' ? 100 : status === 'Resolved' ? 100 : 0,
      duplicateOf: status === 'Duplicate' ? 'SRK-2026-1001' : null,
      rejectionReason: status === 'Rejected' ? 'Outside municipal road jurisdiction after inspection; reporter informed with guidance.' : null,
      internalNotes: [],
      evidence: [{ kind: 'photo', url: evidenceImg[i % evidenceImg.length], name: 'Citizen photo evidence (seed)' }],
      completionEvidence: ['Work Completed', 'Awaiting Verification', 'Resolved'].includes(status)
        ? [{ kind: 'after-photo', url: evidenceImg[(i + 2) % evidenceImg.length], name: 'Completion evidence (seed)' }] : [],
      seed: true,
    };
  });

  const history = [];
  reports.forEach((r) => {
    history.push({ _id: `h-${r._id}-1`, reportId: r._id, from: null, to: 'Submitted', byUserId: r.reporterId, byName: users.find((u) => u._id === r.reporterId)?.name || 'Citizen', note: 'Report submitted with evidence.', at: r.createdAt });
    if (r.status !== 'Submitted') {
      history.push({ _id: `h-${r._id}-2`, reportId: r._id, from: 'Submitted', to: r.status, byUserId: 'u-authority', byName: 'Ayesha Khan', note: `Status updated to ${r.status} through the authority workflow.`, at: r.updatedAt });
    }
  });

  const assignments = reports.filter((r) => r.assignedTeamId).map((r, i) => ({
    _id: `a-${i + 1}`, reportId: r._id, teamId: r.assignedTeamId, assignedBy: 'u-authority',
    status: r.status, targetDate: r.targetDate, notes: 'Inspect on site, upload before/after evidence, and submit completion proof for verification.',
    createdAt: r.createdAt, updatedAt: r.updatedAt,
  }));

  const notifications = [
    { _id: 'n-1', userId: 'u-citizen', title: 'Your report is in progress', body: 'SRK-2026-1001 — Deep pothole near Boat Basin turn is now In Progress.', kind: 'report', reportId: 'r-1', read: false, createdAt: daysAgo(0, 3) },
    { _id: 'n-2', userId: 'u-authority', title: 'Critical report needs verification', body: 'SRK-2026-1003 — Traffic signal stuck on red at Numaish is Verified and awaiting assignment.', kind: 'report', reportId: 'r-3', read: false, createdAt: daysAgo(0, 5) },
    { _id: 'n-3', userId: 'u-field', title: 'Assignment update', body: 'Central Response Team has active assignments on Tariq Road and Shahrah-e-Faisal.', kind: 'assignment', reportId: 'r-14', read: false, createdAt: daysAgo(1) },
    { _id: 'n-4', userId: 'u-admin', title: 'Platform activity', body: 'New citizen reports were submitted in Clifton and Korangi.', kind: 'system', reportId: null, read: false, createdAt: daysAgo(0, 2) },
  ];

  return {
    users,
    citizenProfiles: users.filter((u) => u.role === 'citizen').map((u) => ({ _id: `cp-${u._id}`, userId: u._id, area: u.area, savedLocationIds: [], createdAt: u.createdAt })),
    authorityProfiles: users.filter((u) => u.role === 'authority').map((u) => ({ _id: `ap-${u._id}`, userId: u._id, department: 'Municipal Roads & Street Safety', areas: [u.area], approved: u.status === 'active', createdAt: u.createdAt })),
    fieldTeams,
    reports,
    evidence: reports.flatMap((r) => r.evidence.map((e, i) => ({ _id: `ev-${r._id}-${i}`, reportId: r._id, ...e, uploadedBy: r.reporterId, createdAt: r.createdAt }))),
    assignments,
    history,
    notifications,
    areas: AREAS.map((a, i) => ({ _id: `area-${i + 1}`, ...a, description: `${a.name} — Karachi district area covered by SafeRoute reporting.`, createdAt: daysAgo(120) })),
    categories: CATEGORIES.map((c) => ({ _id: `cat-${c.slug}`, ...c, active: true, createdAt: daysAgo(120) })),
    savedLocations: [
      { _id: 'sl-1', userId: 'u-citizen', label: 'Home — Clifton', area: 'Clifton', lat: 24.8138, lng: 67.03, note: 'Daily commute start', createdAt: daysAgo(20) },
      { _id: 'sl-2', userId: 'u-citizen', label: 'Office — Shahrah-e-Faisal', area: 'Shahrah-e-Faisal', lat: 24.89, lng: 67.1, note: 'Weekday route', createdAt: daysAgo(18) },
    ],
    aiAnalyses: [],
    auditLogs: [
      { _id: 'log-1', actorId: 'u-admin', actorName: 'SafeRoute Super Admin', action: 'seed.loaded', entity: 'system', entityId: 'seed', detail: 'Demo seed data loaded for preview.', createdAt: daysAgo(1) },
    ],
    settings: [
      { _id: 'set-1', key: 'platform', value: { name: 'SafeRoute Karachi', tagline: 'Report. Respond. Protect.', maintenance: false } },
      { _id: 'set-2', key: 'ai', value: { enabled: true, provider: 'OpenRouter', model: process.env.OPENROUTER_MODEL || 'openai/gpt-4o-mini' } },
    ],
    messages: [],
    tokens: [],
  };
}
