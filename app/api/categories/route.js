import { json, fail, cleanString, requireRole, audit } from '@/lib/api';
import { ensureStore, persist, uid } from '@/lib/store';

export async function GET() {
  const state = await ensureStore();
  const categories = state.categories.map((c) => ({
    ...c,
    reportCount: state.reports.filter((r) => r.category === c.slug).length,
    openCount: state.reports.filter((r) => r.category === c.slug && !['Resolved', 'Rejected', 'Duplicate'].includes(r.status)).length,
  }));
  return json({ ok: true, categories });
}

export async function POST(req) {
  const { state, user, error } = await requireRole(req, ['admin']);
  if (error) return error;
  const body = await req.json().catch(() => ({}));
  const name = cleanString(body.name, 60);
  if (name.length < 3) return fail('Enter a category name.');
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (state.categories.some((c) => c.slug === slug)) return fail('This category already exists.', 409);
  const category = { _id: uid('cat'), slug, name, icon: 'faTriangleExclamation', description: cleanString(body.description, 240), active: true, createdAt: new Date().toISOString() };
  state.categories.push(category);
  await persist('categories', category);
  await audit(state, user, 'category.create', 'category', slug, name);
  return json({ ok: true, category, message: `Category "${name}" added.` }, 201);
}

export async function PATCH(req) {
  const { state, user, error } = await requireRole(req, ['admin']);
  if (error) return error;
  const body = await req.json().catch(() => ({}));
  const category = state.categories.find((c) => c.slug === body.slug);
  if (!category) return fail('Category not found.', 404);
  if (typeof body.active === 'boolean') category.active = body.active;
  if (body.description) category.description = cleanString(body.description, 240);
  await persist('categories', category);
  await audit(state, user, 'category.update', 'category', category.slug, `active=${category.active}`);
  return json({ ok: true, category, message: `Category "${category.name}" updated.` });
}
