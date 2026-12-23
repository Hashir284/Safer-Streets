/**
 * Seed MongoDB Atlas with SafeRoute demo data.
 * Usage: set MONGODB_URI in .env.local, then `npm run seed`.
 * Without MONGODB_URI the app uses the same seed in-memory for preview.
 */
import mongoose from 'mongoose';

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.log('MONGODB_URI is not set — nothing to seed. The app will use the seeded in-memory demo store.');
  process.exit(0);
}

const { buildSeed } = await import('../lib/seed.js');
const seed = buildSeed();
await mongoose.connect(uri);
const collections = {
  users: seed.users, citizenprofiles: seed.citizenProfiles, authorityprofiles: seed.authorityProfiles,
  fieldteams: seed.fieldTeams, hazardreports: seed.reports, hazardevidences: seed.evidence,
  assignments: seed.assignments, statushistories: seed.history, notifications: seed.notifications,
  areas: seed.areas, categories: seed.categories, savedlocations: seed.savedLocations,
  auditlogs: seed.auditLogs, systemsettings: seed.settings,
};
for (const [name, docs] of Object.entries(collections)) {
  const col = mongoose.connection.collection(name);
  const existing = await col.countDocuments();
  if (existing > 0) {
    console.log(`${name}: ${existing} existing documents — skipped (seed never overwrites live data).`);
    continue;
  }
  if (docs.length) await col.insertMany(docs);
  console.log(`${name}: seeded ${docs.length} documents.`);
}
await mongoose.disconnect();
console.log('Seed complete.');
