import Dashboard from '@/components/Dashboard';

export const metadata = { title: 'Municipal Authority — Activity Logs' };

export default function Page() {
  return <Dashboard role="authority" section="activity-logs" />;
}
