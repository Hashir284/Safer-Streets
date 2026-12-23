import Dashboard from '@/components/Dashboard';

export const metadata = { title: 'Super Admin — Areas' };

export default function Page() {
  return <Dashboard role="admin" section="areas" />;
}
