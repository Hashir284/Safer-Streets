import Dashboard from '@/components/Dashboard';

export const metadata = { title: 'Super Admin — Audit Logs' };

export default function Page() {
  return <Dashboard role="admin" section="audit-logs" />;
}
