import { BentoDashboard } from '@/components/dashboard/BentoDashboard';
import { getDashboardData } from '@/lib/dashboard-data';

export const metadata = {
  title: 'Overview | Product From Scratch',
};

export default function DashboardPage() {
  const data = getDashboardData();
  return <BentoDashboard data={data} />;
}
