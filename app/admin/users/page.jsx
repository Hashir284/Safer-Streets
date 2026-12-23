import Dashboard from '@/components/Dashboard';

export const metadata = { title: 'Super Admin — Users' };

export default function Page() {
  return <Dashboard role="admin" section="users" />;
}
