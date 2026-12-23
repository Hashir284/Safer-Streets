import { json } from '@/lib/api';
import { clearCookie } from '@/lib/auth';

export async function POST() {
  return json({ ok: true, message: 'Signed out successfully.' }, 200, { 'Set-Cookie': clearCookie() });
}
