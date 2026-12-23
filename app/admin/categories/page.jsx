import Dashboard from '@/components/Dashboard';

export const metadata = { title: 'Super Admin — Categories' };

export default function Page() {
  return <Dashboard role="admin" section="categories" />;
}
