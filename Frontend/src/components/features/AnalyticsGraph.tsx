import { Line } from '@ant-design/plots';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/store';
import { ticketService } from '@/services';
import type { Ticket } from '@/types';
import dayjs from 'dayjs';

const AnalyticsGraph = () => {
  const roles = useAuthStore((state) => state.roles);
  const isAdmin = roles.includes('admin') || roles.includes('superadmin');

  const { data: tickets = [], isLoading } = useQuery<Ticket[]>({
    queryKey: ['all-tickets-analytics', isAdmin],
    queryFn: () => ticketService.listTickets(isAdmin),
  });

  // Group tickets created in the last 7 days
  const last7DaysData = Array.from({ length: 7 }).map((_, i) => {
    const d = dayjs().subtract(6 - i, 'day');
    const dayStr = d.format('DD MMM');
    const count = tickets.filter((t: any) => {
      if (!t.createdAt) return false;
      return dayjs(t.createdAt).isSame(d, 'day');
    }).length;
    return { day: dayStr, value: count };
  });

  const config = {
    data: last7DaysData,
    xField: 'day',
    yField: 'value',
    height: 240,
    point: {
      shapeField: 'circle',
      sizeField: 4,
    },
    interaction: {
      tooltip: {
        marker: false,
      },
    },
    style: {
      lineWidth: 2,
    },
  };

  return (
    <div className="w-full p-2">
      <div className="flex justify-between items-center">
        <h3 className="text-base font-semibold text-gray-800 mb-4">Ticket Analytics (Last 7 Days)</h3>
      </div>
      {isLoading ? (
        <div className="h-[240px] flex items-center justify-center text-gray-500">Loading...</div>
      ) : (
        <Line {...config} />
      )}
    </div>
  );
};

export default AnalyticsGraph;
