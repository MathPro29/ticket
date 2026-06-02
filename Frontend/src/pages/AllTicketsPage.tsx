import { useMemo, useState } from 'react';
import { Input, Tag, Checkbox, Select } from 'antd';
import { SearchOutlined, FilterOutlined, CalendarOutlined } from '@ant-design/icons';
import { ModalTicketDetail } from '../components/features';
import { Paginations } from '../components/global';
import { sample_data } from '../app/data/SampleData';
import { PAGINATION } from '../constants';
import { paginateTickets, searchAndFilterTickets, filterTicketsByPriority, sortTicketsByDate } from '@/utils';
import type { TicketSortOrder } from '@/utils';
import type { Ticket } from '@/types';

const sortOptions = [
  { value: 'latest', label: 'Latest first' },
  { value: 'earliest', label: 'Earliest first' },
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
  const [currentPage, setCurrentPage] = useState<number>(PAGINATION.DEFAULT_PAGE);
  const pageSize = PAGINATION.DEFAULT_PAGE_SIZE;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortBy, setSortBy] = useState<TicketSortOrder>('latest');

  // ===== ใช้ global helper สำหรับ search/filter/sort รายการตั๋ว =====
  const filteredTickets = useMemo(() => {
    const searchedAndStatusTickets = searchAndFilterTickets(sample_data, searchText, statusFilter);
    const filteredByPriorityTickets = filterTicketsByPriority(searchedAndStatusTickets, priorityFilter);
    return sortTicketsByDate(filteredByPriorityTickets, sortBy);
  }, [searchText, statusFilter, priorityFilter, sortBy]);

  // ===== ใช้ global helper สำหรับแบ่งหน้ารายการตั๋ว =====
  const paginatedData = useMemo(() => {
    return paginateTickets(filteredTickets, currentPage, pageSize);
  }, [filteredTickets, currentPage, pageSize]);

  const handleRowClick = (ticket: Ticket) => {
    setSelectedTicket(ticket);
    setIsModalOpen(true);
  };

  return (
    <>
      <div className="w-full">
        {/* Page Header */}
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-xl font-bold text-gray-800">All Tickets</h1>
          <div className="flex items-center gap-3">
            <Input
              placeholder="Search tickets..."
              prefix={<SearchOutlined className="text-gray-400" />}
              value={searchText}
              onChange={(event) => {
                setSearchText(event.target.value);
                setCurrentPage(PAGINATION.DEFAULT_PAGE);
              }}
              className="w-64 rounded-lg"
              allowClear
            />
            <Select
              value={statusFilter}
              onChange={(value) => {
                setStatusFilter(value);
                setCurrentPage(PAGINATION.DEFAULT_PAGE);
              }}
              className="w-40"
              suffixIcon={<FilterOutlined className="text-gray-400" />}
              options={[
                { value: 'all', label: 'All Statuses' },
                { value: 'Open', label: 'Open' },
                { value: 'In Progress', label: 'In Progress' },
                { value: 'Closed', label: 'Closed' },
              ]}
            />
            <Select
              value={priorityFilter}
              onChange={(value) => {
                setPriorityFilter(value);
                setCurrentPage(PAGINATION.DEFAULT_PAGE);
              }}
              className="w-40"
              suffixIcon={<FilterOutlined className="text-gray-400" />}
              options={[
                { value: 'all', label: 'All Priorities' },
                { value: 'Low', label: 'Low' },
                { value: 'Medium', label: 'Medium' },
                { value: 'High', label: 'High' },
              ]}
            />
            <Select
              value={sortBy}
              onChange={(value) => {
                setSortBy(value as TicketSortOrder);
                setCurrentPage(PAGINATION.DEFAULT_PAGE);
              }}
              className="w-40"
              suffixIcon={<CalendarOutlined className="text-gray-400" />}
              options={sortOptions}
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

       <Paginations
        currentPage={currentPage}
        total={filteredTickets.length}
        pageSize={pageSize}
        onChange={(page) => setCurrentPage(page)}
       />
      {/* Modal Ticket Detail */}
      {isModalOpen && (
        <ModalTicketDetail ticket={selectedTicket} onClose={() => setIsModalOpen(false)} />
      )}
      </div>
    </>
  );
}
