import { useMemo, useState } from 'react';
import { Tag, Checkbox } from 'antd';
import { ModalTicketDetail } from '../components/features';
import Paginations from '../components/global/Paginations';
import FiltersBar from '../components/global/Filtersbar';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/store';
import { ticketService } from '@/services';
import { TableSkeleton } from '../components/global';
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  type PaginationState,
  type ColumnDef,
} from "@tanstack/react-table";
import { searchAndFilterTickets, filterTicketsByPriority, sortTicketsByDate } from '@/utils';
import type { TicketSortOrder } from '@/utils';
import type { Ticket } from '@/types';

const columns: ColumnDef<Ticket>[] = [
  { accessorKey: 'ticketNo', header: 'Ticket' },
  { accessorKey: 'title', header: 'Subject' },
  { accessorKey: 'status', header: 'Status' },
  { accessorKey: 'priority', header: 'Priority' },
  { accessorKey: 'customer', header: 'Customer' },
  { accessorKey: 'created_at', header: 'Date' },
];

const STATUS_CONFIG: Record<string, { color: string; label: string }> = {
  Open: { color: '#ff3d89', label: 'Open' },
  'In Progress': { color: '#1890ff', label: 'In Progress' },
  Closed: { color: '#00be8f', label: 'Closed' },
};

const PRIORITY_CONFIG: Record<string, { color: string; label: string }> = {
  High: { color: 'red', label: 'High' },
  Medium: { color: 'orange', label: 'Medium' },
  Low: { color: 'blue', label: 'Low' },
};

export function AllTicketsPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortBy, setSortBy] = useState<TicketSortOrder>('latest');

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0, // TanStack เริ่มหน้าแรกที่ 0
    pageSize: 10,
  });

  const roles = useAuthStore((state) => state.roles);
  const isAdmin = roles.includes('admin') || roles.includes('superadmin');

  // ===== โหลดข้อมูลจาก Backend API ด้วย TanStack Query =====
  const { data: ticketsData, isLoading } = useQuery({
    queryKey: ['tickets', isAdmin],
    queryFn: () => ticketService.listTickets(isAdmin),
  });

  // ===== ใช้ global helper สำหรับ search/filter/sort รายการตั๋ว =====
  const filteredTickets = useMemo(() => {
    const searchedAndStatusTickets = searchAndFilterTickets(ticketsData || [], searchText, statusFilter);
    const filteredByPriorityTickets = filterTicketsByPriority(searchedAndStatusTickets, priorityFilter);
    return sortTicketsByDate(filteredByPriorityTickets, sortBy);
  }, [ticketsData, searchText, statusFilter, priorityFilter, sortBy]);

  const table = useReactTable({
    data: filteredTickets,
    columns,
    state: {
      pagination,
    },
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  // ===== ใช้ data ที่แบ่งหน้าแล้วจาก table instance =====
  const paginatedData = useMemo(() => {
    return table.getRowModel().rows.map(row => row.original);
  }, [table, pagination, filteredTickets]);

  const handleRowClick = (ticket: Ticket) => {
    setSelectedTicket(ticket);
    setIsModalOpen(true);
  };

  if (isLoading) {
    return <TableSkeleton />;
  }

  return (
    <>
      <div className="w-full">
        {/* Page Header */}
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-xl font-bold text-gray-800">All Tickets</h1>
          <div className="flex items-center gap-3">
            <FiltersBar
              onSearchChange={(value) => {
                setSearchText(value);
                setPagination(prev => ({ ...prev, pageIndex: 0 }));
              }}
              onSortChange={(value) => {
                setSortBy(value as TicketSortOrder);
                setPagination(prev => ({ ...prev, pageIndex: 0 }));
              }}
              onStatusChange={(value) => {
                setStatusFilter(value);
                setPagination(prev => ({ ...prev, pageIndex: 0 }));
              }}
              onPriorityChange={(value) => {
                setPriorityFilter(value);
                setPagination(prev => ({ ...prev, pageIndex: 0 }));
              }}
              statusFilter={statusFilter}
              priorityFilter={priorityFilter}
              sortBy={sortBy}
              searchText={searchText}
            />
          </div>
        </div>
        {/* Ticket List Container */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          {/* List Header */}
          <div className="flex items-center px-4 py-2.5 bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wider">
            <div className="w-8"></div>
            <div className="w-24">Ticket</div>
            <div className="flex-1">Subject</div>
            <div className="w-28 text-center">Status</div>
            <div className="w-24 text-center">Priority</div>
            <div className="w-28">Customer</div>
            <div className="w-24 text-right">Date</div>
          </div>

          {/* Ticket Rows */}
          {paginatedData.map((ticket) => {
            const status = STATUS_CONFIG[ticket.status] || { color: '#8c8c8c', label: ticket.status };
            const priority = PRIORITY_CONFIG[ticket.priority] || { color: 'default', label: ticket.priority };

            return (
              <div
                key={ticket.id}
                onClick={() => handleRowClick(ticket)}
                className="flex items-center px-4 py-3 border-b border-gray-100 hover:bg-blue-50/40 cursor-pointer transition-colors group"
              >
                {/* Checkbox */}
                <div className="w-8" onClick={(e) => e.stopPropagation()}>
                  <Checkbox />
                </div>

                {/* Ticket No */}
                <div className="w-24">
                  <span className="text-xs font-mono font-semibold text-indigo-600">
                    {ticket.ticketNo}
                  </span>
                </div>

                {/* Title + Description */}
                <div className="flex-1 min-w-0 pr-4">
                  <p className="text-sm font-medium text-gray-900 truncate group-hover:text-indigo-700 transition-colors">
                    {ticket.title}
                  </p>
                  <p className="text-xs text-gray-400 truncate mt-0.5">
                    {ticket.description}
                  </p>
                </div>

                {/* Status */}
                <div className="w-28 text-center">
                  <Tag
                    color={status.color}
                    className="rounded-full px-2.5 py-0.5 text-xs font-medium border-0"
                  >
                    {status.label}
                  </Tag>
                </div>

                {/* Priority */}
                <div className="w-24 text-center">
                  <Tag color={priority.color} className="rounded-md text-xs border-0">
                    {priority.label}
                  </Tag>
                </div>

                {/* Customer */}
                <div className="w-28">
                  <span className="text-xs text-gray-600 truncate block">
                    {ticket.customer}
                  </span>
                </div>

                {/* Date */}
                <div className="w-24 text-right">
                  <span className="text-xs text-gray-400">{ticket.created_at}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* pagination */}
        <Paginations table={table} />

        {/* Modal Ticket Detail */}
        {isModalOpen && (
          <ModalTicketDetail ticket={selectedTicket} onClose={() => setIsModalOpen(false)} />
        )}
      </div>
    </>
  );
}
