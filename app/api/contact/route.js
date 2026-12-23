import { json, fail, rateLimit, cleanString, isEmail, audit, notifyRole } from '@/lib/api';
import { ensureStore, uid } from '@/lib/store';

export async function POST(req) {
  if (!rateLimit(req, 'contact', 10)) return fail('Too many messages. Please wait a minute.', 429);
  const body = await req.json().catch(() => ({}));
  const name = cleanString(body.name, 80);
  const email = cleanString(body.email, 120).toLowerCase();
  const subject = cleanString(body.subject, 140);
  const message = cleanString(body.message, 2000);
  if (name.length < 2) return fail('Please enter your name.');
  if (!isEmail(email)) return fail('Please enter a valid email address.');
  if (message.length < 10) return fail('Please write a message of at least 10 characters.');
  const state = await ensureStore();
  const record = { _id: uid('msg'), name, email, subject, message, createdAt: new Date().toISOString() };
  state.messages.unshift(record);
  await audit(state, null, 'contact.message', 'message', record._id, `${subject || 'General'} from ${email}`);
  await notifyRole(state, 'admin', 'New contact message', `${name}: ${subject || message.slice(0, 80)}`, 'system');
  return json({
    ok: true,
    message: process.env.EMAIL_PROVIDER
      ? 'Message received. We will reply to your email.'
      : 'Message received and saved for the SafeRoute team. (Email delivery is not configured on this deployment.)',
  }, 201);
}
