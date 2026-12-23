import Dashboard from '@/components/Dashboard';

export const metadata = { title: 'Super Admin — Field Teams' };

export default function Page() {
  return <Dashboard role="admin" section="field-teams" />;
}
