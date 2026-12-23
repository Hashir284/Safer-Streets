import Dashboard from '@/components/Dashboard';

export const metadata = { title: 'Super Admin — Dashboard' };

export default function Page() {
  return <Dashboard role="admin" section="dashboard" />;
}
