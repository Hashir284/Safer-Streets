import Dashboard from '@/components/Dashboard';

export const metadata = { title: 'Super Admin — Reports' };

export default function Page() {
  return <Dashboard role="admin" section="reports" />;
}
