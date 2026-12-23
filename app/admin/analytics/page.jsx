import Dashboard from '@/components/Dashboard';

export const metadata = { title: 'Super Admin — Analytics' };

export default function Page() {
  return <Dashboard role="admin" section="analytics" />;
}
