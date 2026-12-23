export const CATEGORIES = [
  { slug: 'potholes', name: 'Potholes', icon: 'faRoadCircleExclamation', description: 'Deep holes and broken patches that damage vehicles and endanger riders.' },
  { slug: 'damaged-roads', name: 'Damaged Roads', icon: 'faRoad', description: 'Cracked, sunken or eroded road surfaces needing repair.' },
  { slug: 'broken-streetlights', name: 'Broken Streetlights', icon: 'faLightbulb', description: 'Dark streets and failed lighting that reduce night-time safety.' },
  { slug: 'broken-traffic-signals', name: 'Broken Traffic Signals', icon: 'faTrafficLight', description: 'Signals that are off, stuck or unreadable at busy junctions.' },
  { slug: 'missing-road-signs', name: 'Missing Road Signs', icon: 'faSignsPost', description: 'Missing, faded or damaged direction and warning signs.' },
  { slug: 'unsafe-intersections', name: 'Unsafe Intersections', icon: 'faArrowsSplitUpAndLeft', description: 'Junctions with poor visibility, confusing flow or frequent near-misses.' },
  { slug: 'damaged-footpaths', name: 'Damaged Footpaths', icon: 'faPersonWalking', description: 'Broken pavements that force pedestrians onto the road.' },
  { slug: 'blocked-footpaths', name: 'Blocked Footpaths', icon: 'faBan', description: 'Encroachments, parked vehicles or debris blocking walkways.' },
  { slug: 'unsafe-crossings', name: 'Unsafe Pedestrian Crossings', icon: 'faPersonWalkingArrowRight', description: 'Faded zebra crossings and crossings without signals or refuge.' },
  { slug: 'exposed-utilities', name: 'Exposed Utility Hazards', icon: 'faBolt', description: 'Open manholes, exposed wires and uncovered utility trenches.' },
  { slug: 'construction-zones', name: 'Dangerous Construction Zones', icon: 'faHelmetSafety', description: 'Unmarked works, missing barriers and unsafe diversions.' },
  { slug: 'fallen-trees', name: 'Fallen Trees & Obstacles', icon: 'faTree', description: 'Fallen trees, poles and debris obstructing streets.' },
  { slug: 'road-flooding', name: 'Road Flooding', icon: 'faWater', description: 'Standing water and flooded underpasses after rain or leakage.' },
  { slug: 'other', name: 'Other Street Hazards', icon: 'faTriangleExclamation', description: 'Any other road or street danger that needs attention.' },
];

export const AREAS = [
  { name: 'Clifton', lat: 24.8138, lng: 67.0300 },
  { name: 'DHA', lat: 24.8000, lng: 67.0600 },
  { name: 'Saddar', lat: 24.8608, lng: 67.0104 },
  { name: 'Gulshan-e-Iqbal', lat: 24.9200, lng: 67.0900 },
  { name: 'North Nazimabad', lat: 24.9350, lng: 67.0400 },
  { name: 'PECHS', lat: 24.8700, lng: 67.0600 },
  { name: 'Korangi', lat: 24.8300, lng: 67.1300 },
  { name: 'Malir', lat: 24.8900, lng: 67.2000 },
  { name: 'Orangi Town', lat: 24.9500, lng: 66.9900 },
  { name: 'Lyari', lat: 24.8600, lng: 66.9900 },
  { name: 'Bahadurabad', lat: 24.8850, lng: 67.0700 },
  { name: 'Shahrah-e-Faisal', lat: 24.8900, lng: 67.1000 },
  { name: 'Federal B Area', lat: 24.9300, lng: 67.0700 },
  { name: 'Gulistan-e-Johar', lat: 24.9150, lng: 67.1300 },
];

export const STATUSES = [
  'Submitted', 'Under Review', 'Verified', 'Assigned', 'In Progress',
  'Work Completed', 'Awaiting Verification', 'Resolved',
  'Rejected', 'Duplicate', 'On Hold', 'Reopened',
];
export const PRIORITIES = ['Critical', 'High', 'Medium', 'Low'];
export const SEVERITIES = ['Critical', 'High', 'Medium', 'Low'];
export const ROLES = ['citizen', 'authority', 'field-team', 'admin'];
export const ROLE_LABELS = {
  citizen: 'Citizen',
  authority: 'Municipal Authority',
  'field-team': 'Field Team',
  admin: 'Super Admin',
};
export const ROLE_HOME = {
  citizen: '/citizen/dashboard',
  authority: '/authority/dashboard',
  'field-team': '/field-team/dashboard',
  admin: '/admin/dashboard',
};

const U = (id, w = 1600) => `https://images.unsplash.com/${id}?q=80&w=${w}&auto=format&fit=crop`;
export const IMAGES = {
  hero: U('photo-1477959858617-67f85cf4f1df', 2000),
  cityNight: U('photo-1519501025264-65ba15a82390'),
  road: U('photo-1449824913935-59a10b8d2000'),
  skyline: U('photo-1480714378408-67cf0d13bc1b'),
  street: U('photo-1514565131-fce0801e5785'),
  lights: U('photo-1465447142348-e9952c393450'),
  bus: U('photo-1544620347-c4fd4a3d5957'),
  camera: U('photo-1502920917128-1aa500764cbd'),
  downtown: U('photo-1494522855154-9297ac14b55f'),
  crossing: U('photo-1474487548417-781cb71495f3'),
  bridge: U('photo-1524231757912-21f4fe3a7200'),
  traffic: U('photo-1533929736458-ca588d08c8be'),
};

export const KARACHI_CENTER = [24.8800, 67.0600];

export function categoryName(slug) {
  return CATEGORIES.find((c) => c.slug === slug)?.name || slug;
}
export function statusTone(status) {
  if (status === 'Resolved') return 'resolved';
  if (['Rejected', 'Duplicate'].includes(status)) return 'muted';
  if (['On Hold', 'Reopened', 'Awaiting Verification'].includes(status)) return 'amber';
  if (['Verified', 'Assigned', 'In Progress', 'Work Completed'].includes(status)) return 'active';
  return 'crimson';
}
