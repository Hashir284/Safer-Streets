import { json, fail, cleanString, rateLimit, requireRole, audit } from '@/lib/api';
import { persist, uid } from '@/lib/store';
import { CATEGORIES, categoryName } from '@/lib/constants';

/**
 * AI Hazard Intelligence via OpenRouter.
 * - With OPENROUTER_API_KEY: real model analysis (text + optional image URL).
 * - Without it: a clearly-labelled BASIC keyword classifier (not AI) so the
 *   workflow still helps, plus an honest configuration state. AI suggestions
 *   never close complaints or certify a location as safe.
 */
const KEYWORDS = [
  ['potholes', ['pothole', 'hole in road', 'gaddha']],
  ['broken-streetlights', ['streetlight', 'street light', 'dark street', 'light not working', 'lamp']],
  ['broken-traffic-signals', ['signal', 'traffic light']],
  ['road-flooding', ['flood', 'standing water', 'water logging', 'underpass water']],
  ['exposed-utilities', ['manhole', 'exposed wire', 'open drain', 'electric wire']],
  ['unsafe-crossings', ['zebra', 'crossing', 'pedestrian']],
  ['damaged-footpaths', ['footpath broken', 'pavement broken', 'sidewalk']],
  ['blocked-footpaths', ['blocked footpath', 'encroachment', 'stalls on footpath']],
  ['fallen-trees', ['fallen tree', 'tree fell', 'pole fell']],
  ['construction-zones', ['construction', 'diversion', 'barrier missing']],
  ['missing-road-signs', ['sign missing', 'no sign', 'sign board']],
  ['unsafe-intersections', ['intersection', 'blind turn', 'u-turn', 'chowrangi dangerous']],
  ['damaged-roads', ['cracked road', 'sunken', 'road damaged', 'broken road']],
];

function basicClassify(text) {
  const lower = text.toLowerCase();
  let best = { slug: 'other', hits: 0 };
  for (const [slug, words] of KEYWORDS) {
    const hits = words.filter((w) => lower.includes(w)).length;
    if (hits > best.hits) best = { slug, hits };
  }
  const severity = /critical|accident|injur|death|open manhole|exposed wire|signal.*(off|stuck)/.test(lower)
    ? 'Critical'
    : /deep|dangerous|dark|flood|blocked/.test(lower) ? 'High'
    : /small|minor|faded/.test(lower) ? 'Low' : 'Medium';
  return {
    provider: 'basic-keyword-classifier',
    label: 'Basic mode — keyword suggestion (not AI). Set OPENROUTER_API_KEY for real AI analysis.',
    category: best.slug, categoryName: categoryName(best.slug), severity,
    summary: `Suggested category "${categoryName(best.slug)}" with ${severity} severity based on keywords in your description. Please review before submitting.`,
    confidence: null,
    descriptionHelp: 'Tip: include the exact street, nearest landmark, how long the hazard has existed, and who it endangers (riders, pedestrians, school children).',
  };
}

export async function POST(req) {
  if (!rateLimit(req, 'ai', 20)) return fail('Too many AI requests. Please wait a minute.', 429);
  const { state, user, error } = await requireRole(req, null);
  if (error) return error;
  const body = await req.json().catch(() => ({}));
  const text = cleanString(`${body.title || ''} ${body.description || ''}`, 3000);
  if (text.length < 10) return fail('Describe the hazard first, then ask for AI assistance.');
  const imageUrl = typeof body.imageUrl === 'string' && body.imageUrl.startsWith('https://') ? body.imageUrl : null;

  const similar = state.reports
    .filter((r) => text.toLowerCase().split(/\W+/).some((w) => w.length > 5 && r.title.toLowerCase().includes(w)))
    .slice(0, 3)
    .map((r) => ({ reportId: r.reportId, title: r.title, area: r.area, status: r.status }));

  if (!process.env.OPENROUTER_API_KEY) {
    const result = { ...basicClassify(text), similar, configured: false };
    const record = { _id: uid('ai'), userId: user._id, reportId: body.reportId || null, ...result, createdAt: new Date().toISOString() };
    state.aiAnalyses.unshift(record);
    await persist('aiAnalyses', record);
    return json({ ok: true, analysis: result });
  }

  try {
    const model = process.env.OPENROUTER_MODEL || 'openai/gpt-4o-mini';
    const content = [
      {
        type: 'text',
        text: `You are SafeRoute Karachi's hazard intelligence assistant. Analyse this citizen road-hazard report${imageUrl ? ' and the attached photo' : ''}. Respond ONLY with JSON: {"category":"one of ${CATEGORIES.map((c) => c.slug).join('|')}","severity":"Critical|High|Medium|Low","summary":"2 sentence plain-English summary","confidence":0.0-1.0,"descriptionHelp":"one tip to improve the report"}. Never certify a location as safe.\n\nReport: ${text}`,
      },
    ];
    if (imageUrl) content.push({ type: 'image_url', image_url: { url: imageUrl } });
    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'X-Title': 'SafeRoute Karachi',
      },
      body: JSON.stringify({ model, messages: [{ role: 'user', content }], temperature: 0.2 }),
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      return fail(`OpenRouter request failed (${res.status}). ${detail.slice(0, 180)}`, 502);
    }
    const data = await res.json();
    const raw = data.choices?.[0]?.message?.content || '{}';
    const parsed = JSON.parse(raw.replace(/```json|```/g, '').trim());
    const category = CATEGORIES.some((c) => c.slug === parsed.category) ? parsed.category : 'other';
    const result = {
      provider: 'openrouter', label: `AI suggestion via OpenRouter (${model}) — review before submitting.`,
      model, category, categoryName: categoryName(category),
      severity: ['Critical', 'High', 'Medium', 'Low'].includes(parsed.severity) ? parsed.severity : 'Medium',
      summary: cleanString(parsed.summary, 600),
      confidence: typeof parsed.confidence === 'number' ? parsed.confidence : null,
      descriptionHelp: cleanString(parsed.descriptionHelp, 400),
      similar, configured: true,
    };
    const record = { _id: uid('ai'), userId: user._id, reportId: body.reportId || null, ...result, createdAt: new Date().toISOString() };
    state.aiAnalyses.unshift(record);
    await persist('aiAnalyses', record);
    await audit(state, user, 'ai.analyze', 'ai', record._id, `${category}/${result.severity}`);
    return json({ ok: true, analysis: result });
  } catch (err) {
    return fail(`AI analysis failed: ${err.message}`, 502);
  }
}

export async function GET() {
  return json({
    ok: true,
    configured: Boolean(process.env.OPENROUTER_API_KEY),
    provider: 'OpenRouter',
    model: process.env.OPENROUTER_MODEL || 'openai/gpt-4o-mini',
    note: process.env.OPENROUTER_API_KEY
      ? 'OpenRouter AI is configured.'
      : 'OPENROUTER_API_KEY is not set — basic keyword suggestions only, clearly labelled.',
  });
}
