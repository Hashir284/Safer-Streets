import Dashboard from '@/components/Dashboard';

export const metadata = { title: 'Super Admin — Assignments' };

export default function Page() {
  return <Dashboard role="admin" section="assignments" />;
}
