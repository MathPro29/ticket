import React from 'react';
import type { Ticket } from '@/types';
import { Tag } from 'antd';
import { ClockCircleOutlined, UserOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

// ===== ประเภทข้อมูล Props ของการ์ดตั๋ว =====
interface TicketReplyCardProps {
  ticket: Ticket;
  isActive: boolean;
  onClick: () => void;
}

// ===== สีของสถานะตั๋ว =====
const STATUS_CONFIG: Record<string, { color: string; bg: string }> = {
  Open: { color: '#f43f5e', bg: '#fff1f2' },
  'In Progress': { color: '#3b82f6', bg: '#eff6ff' },
  Closed: { color: '#10b981', bg: '#ecfdf5' },
};

// ===== สีของระดับความสำคัญ =====
const PRIORITY_CONFIG: Record<string, string> = {
  High: '#ef4444',
  Medium: '#f59e0b',
  Low: '#6366f1',
};

// ===== ฟังก์ชันช่วยดึงสีสถานะ =====
function getStatusConfig(status: string) {
  return STATUS_CONFIG[status] || { color: '#8c8c8c', bg: '#f5f5f5' };
}

// ===== ฟังก์ชันช่วยดึงสี priority =====
function getPriorityColor(priority: string) {
  return PRIORITY_CONFIG[priority] || 'default';
}

// ===== Component การ์ดตั๋วในรายการด้านซ้าย =====
const TicketReplyCard: React.FC<TicketReplyCardProps> = ({ ticket, isActive, onClick }) => {
  const statusCfg = getStatusConfig(ticket.status);
  const priorityColor = getPriorityColor(ticket.priority);

  return (
    <div
      onClick={onClick}
      className={`w-full border rounded-xl p-4 transition-all duration-200 cursor-pointer flex flex-col gap-2 ${
        isActive
          ? 'border-indigo-400 bg-indigo-50/50 shadow-sm ring-1 ring-indigo-200'
          : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60 hover:shadow-sm'
      }`}
    >
      {/* ===== แถวบน แสดงเลขตั๋ว priority และวันที่ ===== */}
      <div className="flex justify-between items-center w-full">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
            {ticket.ticketNo}
          </span>
          <Tag color={priorityColor} className="text-[10px] uppercase font-bold border-0 px-1.5 py-0 rounded m-0">
            {ticket.priority}
          </Tag>
        </div>

        <span className="text-xs text-gray-400 flex items-center gap-1">
          <ClockCircleOutlined />
          {dayjs(ticket.created_at).format('DD MMM YYYY')}
        </span>
      </div>

      {/* ===== ชื่อเรื่องของตั๋ว ===== */}
      <h3 className={`text-sm font-semibold truncate ${isActive ? 'text-indigo-700' : 'text-slate-800'}`}>
        {ticket.title}
      </h3>

      {/* ===== แถวล่าง แสดงลูกค้าและสถานะ ===== */}
      <div className="flex justify-between items-center mt-1">
        <span className="text-xs text-gray-500 truncate max-w-[120px] flex items-center gap-1.5">
          <UserOutlined className="text-gray-400" />
          {ticket.customer}
        </span>

        <span
          className="text-xs font-semibold px-2 py-0.5 rounded-full"
          style={{ color: statusCfg.color, backgroundColor: statusCfg.bg }}
        >
          {ticket.status}
        </span>
      </div>
    </div>
  );
};

export default TicketReplyCard;
