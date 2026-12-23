import Dashboard from '@/components/Dashboard';

export const metadata = { title: 'Super Admin — Citizens' };

export default function Page() {
  return <Dashboard role="admin" section="citizens" />;
}
