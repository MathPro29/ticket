import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/store';
import { dashboardService } from '@/services';
import SumCard from '../components/features/SumCard';
import RecentTickets from '../components/features/RecentTickets';
import PieChartStatus from '../components/features/PieChartStatus';
import AnalyticsGraph from '../components/features/AnalyticsGraph';
import { TicketIcon, CheckCircleIcon, ClockIcon, UsersIcon } from '@heroicons/react/24/outline';

export function DashboardPage() {
  const roles = useAuthStore((state) => state.roles);
  const isAdmin = roles.includes('admin') || roles.includes('superadmin');

  const { data: metrics } = useQuery({
    queryKey: ['dashboard-metrics', isAdmin],
    queryFn: () => dashboardService.getSummary(isAdmin),
  });

  const total = metrics?.totalTickets ?? 0;
  const open = metrics?.totalOpenTickets ?? 0;
  const inProgress = metrics?.totalPendingTickets ?? 0;
  const closed = metrics?.totalClosedTickets ?? 0;

  return (
    <>
      {/* Header Dashboard */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
      </div>
      <div className="grid grid-cols-4 gap-4">
        <SumCard
          icon={<TicketIcon className="w-6 h-6 text-white" />}
          title="Total Tickets"
          value={Number(total)}
          color="bg-[#4e56c0]"
        />
        <SumCard
          icon={<CheckCircleIcon className="w-6 h-6 text-white" />}
          title="OPEN TICKETS"
          value={Number(open)}
          color="bg-[#ff3d89]"
        />
        <SumCard
          icon={<ClockIcon className="w-6 h-6 text-white" />}
          title="IN PROGRESS"
          value={Number(inProgress)}
          color="bg-[#1890ff]"
        />
        <SumCard
          icon={<UsersIcon className="w-6 h-6 text-white" />}
          title="CLOSED TICKETS"
          value={Number(closed)}
          color="bg-[#00be8f]"
        />
      </div>
      <div className="grid gap-4 w-full mt-4">
        <RecentTickets />
      </div>

      <div className="grid grid-cols-2 gap-4 mt-4 w-full">
        <div className="border rounded-lg bg-white shadow-sm p-4 flex justify-center items-center">
          <PieChartStatus />
        </div>
        <div className="border rounded-lg bg-white shadow-sm p-4 flex justify-center items-center">
          <AnalyticsGraph />
        </div>
      </div>
    </>
  );
}
