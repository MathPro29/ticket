import SumCard from '../components/features/SumCard';
import RecentTickets from '../components/features/RecentTickets';
import PieChartStatus from '../components/features/PieChartStatus';
import AnalyticsGraph from '../components/features/AnalyticsGraph';
import { TicketIcon, CheckCircleIcon, ClockIcon, UsersIcon } from '@heroicons/react/24/outline';

export function DashboardPage() {
  return (
    <>
      {/* Header Dashboard */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
      </div>
      <div className="grid grid-cols-4 gap-4">
        <SumCard icon={<TicketIcon className="w-6 h-6" />} title="Total Tickets" value={100} color="#4e56c0" />
        <SumCard icon={<CheckCircleIcon className="w-6 h-6" />} title="OPEN TICKETS" value={50} color="#4e56c0" />
        <SumCard icon={<ClockIcon className="w-6 h-6" />} title="IN PROGRESS" value={25} color="#4e56c0" />
        <SumCard icon={<UsersIcon className="w-6 h-6" />} title="CLOSED TICKETS" value={75} color="#4e56c0" />
      </div>
      <div className="grid gap-4 w-full mt-4">
        <RecentTickets />
      </div>

      <div className="grid grid-cols-2 gap-4 mt-4 w-full">
        <div className='border rounded-lg bg-white shadow-sm p-4 flex justify-center items-center'>
          <PieChartStatus />
        </div>
        <div className='border rounded-lg bg-white shadow-sm p-4 flex justify-center items-center'>
          <AnalyticsGraph />
        </div>
      </div>
    </>
  );
}
