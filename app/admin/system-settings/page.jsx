import Dashboard from '@/components/Dashboard';

export const metadata = { title: 'Super Admin — System Settings' };

export default function Page() {
  return <Dashboard role="admin" section="system-settings" />;
}
