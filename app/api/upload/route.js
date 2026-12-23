import { json, fail, requireRole } from '@/lib/api';

/**
 * Media upload. With Cloudinary configured, images are stored there.
 * Without it, the API honestly reports local-preview mode: the client keeps a
 * compressed data-URL preview attached to the report evidence instead of
 * pretending a cloud upload happened.
 */
export async function POST(req) {
  const { error } = await requireRole(req, null);
  if (error) return error;
  const body = await req.json().catch(() => ({}));
  const dataUrl = String(body.dataUrl || '');
  const name = String(body.name || 'evidence').slice(0, 120);
  if (!/^data:(image\/(png|jpe?g|webp)|video\/(mp4|webm));base64,/.test(dataUrl)) {
    return fail('Only JPG, PNG, WebP images or MP4/WebM video evidence are accepted.');
  }
  const bytes = Math.ceil((dataUrl.length * 3) / 4);
  if (bytes > 4 * 1024 * 1024) return fail('File is too large. Please use evidence under 4 MB.');

  const configured = process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET;
  if (!configured) {
    return json({
      ok: true, mode: 'local-preview', url: dataUrl, name,
      message: 'Cloudinary is not configured — evidence kept as an on-report preview (demo mode).',
    });
  }
  try {
    const { v2: cloudinary } = await import('cloudinary');
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
    });
    const result = await cloudinary.uploader.upload(dataUrl, { folder: 'saferoute-karachi', resource_type: 'auto' });
    return json({ ok: true, mode: 'cloudinary', url: result.secure_url, name, message: 'Evidence uploaded to Cloudinary.' });
  } catch (err) {
    return fail(`Cloudinary upload failed: ${err.message}`, 502);
  }
}
