import Dashboard from '@/components/Dashboard';

export const metadata = { title: 'Super Admin — Authorities' };

export default function Page() {
  return <Dashboard role="admin" section="authorities" />;
}
