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
  global.__srkStore = { state: freshState(), loaded: false, loading: null, mode: process.env.MONGODB_URI ? 'mongodb' : 'memory-demo' };
}
const store = global.__srkStore;

export function dataMode() {
  return process.env.MONGODB_URI ? 'mongodb' : 'memory-demo';
}

export async function ensureStore() {
  if (store.loaded || !process.env.MONGODB_URI) { store.loaded = true; return store.state; }
  if (!store.loading) {
    store.loading = (async () => {
      try {
        await connectMongo();
        for (const c of COLLECTIONS) {
          const Model = MODELS[c];
          if (!Model || c === 'tokens' || c === 'messages') continue;
          const docs = await Model.find({}).lean();
          if (docs.length) {
            store.state[c] = docs.map((d) => ({ ...d, _id: String(d._id) }));
          } else if (store.state[c]?.length) {
            await Model.insertMany(store.state[c].map((d) => ({ ...d })), { ordered: false }).catch(() => {});
          }
        }
        store.mode = 'mongodb';
      } catch (err) {
        // Never crash the product because Atlas is unreachable: fall back to
        // the seeded demo store and surface the mode honestly via /api/health.
        console.error('[saferoute] MongoDB unavailable, using demo store:', err.message);
        store.mode = 'memory-demo';
      }
      store.loaded = true;
    })();
  }
  await store.loading;
  return store.state;
}

export async function persist(collection, doc) {
  if (!process.env.MONGODB_URI || store.mode !== 'mongodb') return;
  const Model = MODELS[collection];
  if (!Model || !doc?._id) return;
  try {
    await Model.updateOne({ _id: doc._id }, { $set: { ...doc } }, { upsert: true });
  } catch (err) {
    console.error('[saferoute] persist failed', collection, err.message);
  }
}

export async function persistDelete(collection, id) {
  if (!process.env.MONGODB_URI || store.mode !== 'mongodb') return;
  const Model = MODELS[collection];
  if (!Model) return;
  try { await Model.deleteOne({ _id: id }); } catch { /* logged by caller flows */ }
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
