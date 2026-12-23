import Dashboard from '@/components/Dashboard';

export const metadata = { title: 'Citizen — My Reports' };

export default function Page() {
  return <Dashboard role="citizen" section="my-reports" />;
}
