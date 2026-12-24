import mongoose from 'mongoose';

/**
 * Mongoose models for SafeRoute Karachi (MongoDB Atlas in production).
 * Schemas are intentionally explicit for core fields while allowing the
 * workflow metadata the platform records (history, notes, evidence).
 */
const opts = { timestamps: true, strict: false };

function model(name, schema) {
  return mongoose.models[name] || mongoose.model(name, schema);
}

export const User = model('User', new mongoose.Schema({
  _id: String, name: String, email: { type: String, index: true, unique: true },
  phone: String, passwordHash: String,
  role: { type: String, enum: ['citizen', 'authority', 'field-team', 'admin'], index: true },
  status: { type: String, enum: ['active', 'suspended', 'pending'], default: 'active', index: true },
  emailVerified: { type: Boolean, default: false },
  area: String, teamId: String, avatar: String,
}, opts));

export const CitizenProfile = model('CitizenProfile', new mongoose.Schema({
  _id: String, userId: { type: String, index: true }, area: String, savedLocationIds: [String],
}, opts));

export const AuthorityProfile = model('AuthorityProfile', new mongoose.Schema({
  _id: String, userId: { type: String, index: true }, department: String, areas: [String], approved: Boolean,
}, opts));

export const FieldTeam = model('FieldTeam', new mongoose.Schema({
  _id: String, name: String, leadUserId: String, memberIds: [String],
  areas: [String], specialties: [String], status: String, phone: String,
}, opts));

export const HazardReport = model('HazardReport', new mongoose.Schema({
  _id: String, reportId: { type: String, index: true, unique: true },
  title: String, category: { type: String, index: true }, description: String,
  area: { type: String, index: true }, street: String, landmark: String,
  lat: Number, lng: Number,
  status: { type: String, index: true }, priority: String, severity: String,
  reporterId: { type: String, index: true }, assignedTeamId: { type: String, index: true },
  targetDate: Date, observedAt: Date, resolvedAt: Date, reopenedCount: Number,
  duplicateOf: String, rejectionReason: String, internalNotes: [Object],
  evidence: [Object], completionEvidence: [Object], progress: Number,
}, opts));

export const HazardEvidence = model('HazardEvidence', new mongoose.Schema({
  _id: String, reportId: { type: String, index: true }, kind: String, url: String, uploadedBy: String,
}, opts));

export const Assignment = model('Assignment', new mongoose.Schema({
  _id: String, reportId: { type: String, index: true }, teamId: { type: String, index: true },
  assignedBy: String, status: String, targetDate: Date, notes: String,
}, opts));

export const StatusHistory = model('StatusHistory', new mongoose.Schema({
  _id: String, reportId: { type: String, index: true }, from: String, to: String,
  byUserId: String, byName: String, note: String, at: Date,
}, opts));

export const Notification = model('Notification', new mongoose.Schema({
  _id: String, userId: { type: String, index: true }, title: String, body: String,
  kind: String, reportId: String, read: { type: Boolean, default: false, index: true },
}, opts));

export const Area = model('Area', new mongoose.Schema({
  _id: String, name: { type: String, index: true }, lat: Number, lng: Number, description: String,
}, opts));

export const Category = model('Category', new mongoose.Schema({
  _id: String, slug: { type: String, index: true, unique: true }, name: String, icon: String, description: String, active: Boolean,
}, opts));

export const SavedLocation = model('SavedLocation', new mongoose.Schema({
  _id: String, userId: { type: String, index: true }, label: String, area: String, lat: Number, lng: Number, note: String,
}, opts));

export const AIAnalysis = model('AIAnalysis', new mongoose.Schema({
  _id: String, reportId: String, userId: String, provider: String, model: String,
  category: String, severity: String, summary: String, confidence: Number, raw: Object,
}, opts));

export const AuditLog = model('AuditLog', new mongoose.Schema({
  _id: String, actorId: String, actorName: String, action: String, entity: String, entityId: String, detail: String,
}, opts));

export const SystemSetting = model('SystemSetting', new mongoose.Schema({
  _id: String, key: { type: String, index: true, unique: true }, value: mongoose.Schema.Types.Mixed,
}, opts));

export const AuthToken = model('AuthToken', new mongoose.Schema({
  _id: String, userId: { type: String, index: true }, kind: { type: String, index: true },
  hash: { type: String, index: true }, expiresAt: Number,
}, opts));

export const MODELS = {
  users: User, citizenProfiles: CitizenProfile, authorityProfiles: AuthorityProfile,
  fieldTeams: FieldTeam, reports: HazardReport, evidence: HazardEvidence,
  assignments: Assignment, history: StatusHistory, notifications: Notification,
  areas: Area, categories: Category, savedLocations: SavedLocation,
  aiAnalyses: AIAnalysis, auditLogs: AuditLog, settings: SystemSetting,
  messages: SystemSetting, tokens: AuthToken,
};

let cached = global.__srkMongoose;
export async function connectMongo() {
  if (!process.env.MONGODB_URI) return null;
  if (cached?.conn) return cached.conn;
  if (!cached) cached = global.__srkMongoose = { conn: null, promise: null };
  if (!cached.promise) {
    cached.promise = mongoose.connect(process.env.MONGODB_URI, { bufferCommands: false });
  }
  cached.conn = await cached.promise;
  return cached.conn;
}
