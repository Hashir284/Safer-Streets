import { json } from '@/lib/api';
import { ensureStore, dataMode } from '@/lib/store';

export async function GET() {
  const state = await ensureStore();
  return json({
    ok: true,
    app: 'SafeRoute Karachi',
    dataMode: dataMode(),
    integrations: {
      mongodb: Boolean(process.env.MONGODB_URI),
      openrouter: Boolean(process.env.OPENROUTER_API_KEY),
      cloudinary: Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY),
      email: Boolean(process.env.EMAIL_PROVIDER),
      webPush: Boolean(process.env.WEB_PUSH_PUBLIC_KEY),
      osrm: true,
      openStreetMap: true,
    },
    counts: { reports: state.reports.length, users: state.users.length, teams: state.fieldTeams.length },
  });
}
