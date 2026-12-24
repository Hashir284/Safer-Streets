import { buildSeed } from './seed.js';
import { connectMongo, MODELS } from './models.js';

/**
 * Data layer.
 * - With MONGODB_URI: Mongoose/Atlas is the persistence layer. Collections are
 *   loaded once into a server cache and every mutation is written through to
 *   MongoDB (upsert by _id), so data survives restarts.
 * - Without MONGODB_URI: a seeded in-memory demo store keeps the full product
 *   working for preview. Data resets on restart — labelled honestly in the UI
 *   footer of dashboards, README and /api/health.
 */
const COLLECTIONS = ['users', 'citizenProfiles', 'authorityProfiles', 'fieldTeams', 'reports', 'evidence', 'assignments', 'history', 'notifications', 'areas', 'categories', 'savedLocations', 'aiAnalyses', 'auditLogs', 'settings', 'messages', 'tokens'];

function freshState() {
  const seed = buildSeed();
  const state = {};
  for (const c of COLLECTIONS) state[c] = seed[c] || [];
  return state;
}

if (!global.__srkStore) {
  global.__srkStore = { state: freshState(), loaded: false, loading: null, lastLoad: 0, mode: process.env.MONGODB_URI ? 'mongodb' : 'memory-demo' };
}
const store = global.__srkStore;

export function dataMode() {
  return process.env.MONGODB_URI ? 'mongodb' : 'memory-demo';
}

const REFRESH_MS = 1500;

async function loadFromMongo() {
  await connectMongo();
  await Promise.all(COLLECTIONS.map(async (c) => {
    const Model = MODELS[c];
    if (!Model || c === 'messages') return;
    const docs = await Model.find({}).lean();
    if (docs.length) {
      store.state[c] = docs.map((d) => ({ ...d, _id: String(d._id) }));
    } else if (store.state[c]?.length && c !== 'tokens') {
      // First boot against an empty database: seed it once.
      await Model.insertMany(store.state[c].map((d) => ({ ...d })), { ordered: false }).catch(() => {});
    } else if (c === 'tokens') {
      store.state[c] = [];
    }
  }));
  store.mode = 'mongodb';
  store.lastLoad = Date.now();
}

/**
 * Serverless instances each hold a cache; without re-reading Mongo a user who
 * registers on instance A is invisible to login on instance B (the original
 * "signup works, login/me fails, duplicate signup succeeds" bug). Data volume
 * is small, so re-read collections when the cache is older than REFRESH_MS,
 * and immediately when `force` collections are requested (auth paths).
 */
export async function ensureStore(force = null) {
  if (!process.env.MONGODB_URI) { store.loaded = true; return store.state; }
  const stale = Date.now() - store.lastLoad > REFRESH_MS;
  if (store.loaded && !stale && !force) return store.state;
  if (!store.loading) {
    store.loading = (async () => {
      try {
        await loadFromMongo();
      } catch (err) {
        console.error('[saferoute] MongoDB unavailable, using demo store:', err.message);
        if (!store.loaded) store.mode = 'memory-demo';
      }
      store.loaded = true;
    })().finally(() => { store.loading = null; });
  }
  await store.loading;
  return store.state;
}

export async function persist(collection, doc) {
  if (!process.env.MONGODB_URI || store.mode !== 'mongodb') return true;
  const Model = MODELS[collection];
  if (!Model || !doc?._id) return false;
  try {
    await Model.updateOne({ _id: doc._id }, { $set: { ...doc } }, { upsert: true });
    return true;
  } catch (err) {
    console.error('[saferoute] persist failed', collection, err.message);
    return false;
  }
}

export async function persistDelete(collection, id) {
  if (!process.env.MONGODB_URI || store.mode !== 'mongodb') return true;
  const Model = MODELS[collection];
  if (!Model) return false;
  try { await Model.deleteOne({ _id: id }); return true; } catch { return false; }
}

export function uid(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function publicUser(u) {
  if (!u) return null;
  const { passwordHash, ...rest } = u;
  return rest;
}

export function publicReport(r, viewer) {
  if (!r) return null;
  const out = { ...r };
  if (!viewer || viewer.role === 'citizen') {
    delete out.internalNotes;
  }
  return out;
}
