import Dashboard from '@/components/Dashboard';

export const metadata = { title: 'Super Admin — Integrations' };

export default function Page() {
  return <Dashboard role="admin" section="integrations" />;
}
