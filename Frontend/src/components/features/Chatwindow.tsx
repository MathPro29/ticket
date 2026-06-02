import React, { useState } from 'react';
import {
  CustomerServiceOutlined,
  MessageOutlined,
  PaperClipOutlined,
  SendOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { Button, Input, Tag } from 'antd';
import type { Ticket } from '@/types';
import CloseTicketModal from './CloseTicketModal';
import dayjs from 'dayjs';

const { TextArea } = Input;

// ===== ประเภทข้อมูล Props ของ Chatwindow =====
interface ChatwindowProps {
  ticket: Ticket | null;
  onReplySent?: (ticketId: number) => void;
  onCloseTicketConfirm?: (ticketId: number, reason: string) => void;
}

// ===== ประเภทข้อมูล Props ของ sub-components =====
interface TicketHeaderProps {
  ticket: Ticket;
  onCloseTicket: () => void;
  closeModalOpen: boolean;
  onCloseModal: () => void;
  onConfirmClose: (reason: string) => void;
}

interface ReplyComposerProps {
  replyText: string;
  onReplyTextChange: (value: string) => void;
  onSendReply: () => void;
  ticket: Ticket;
}

// ===== สีของสถานะตั๋ว =====
const STATUS_CONFIG: Record<string, { color: string; bg: string }> = {
  Open: { color: '#ff3d89', bg: '#fff0f6' },
  'In Progress': { color: '#1890ff', bg: '#e6f7ff' },
  Closed: { color: '#00be8f', bg: '#f6ffed' },
};

// ===== สีของระดับความสำคัญ =====
const PRIORITY_CONFIG: Record<string, string> = {
  High: 'red',
  Medium: 'orange',
  Low: 'blue',
};

// ===== ฟังก์ชันช่วยดึงสีสถานะ =====
function getStatusConfig(status: string) {
  return STATUS_CONFIG[status] || { color: '#8c8c8c', bg: '#f5f5f5' };
}

// ===== ฟังก์ชันช่วยดึงสี priority =====
function getPriorityColor(priority: string) {
  return PRIORITY_CONFIG[priority] || 'default';
}

// ===== Component กรณียังไม่ได้เลือกตั๋ว =====
function EmptyTicketState() {
  return (
    <div className="h-full w-full flex flex-col items-center justify-center bg-gray-50/50 p-8 text-center">
      <div className="w-14 h-14 bg-gray-100 rounded-lg flex items-center justify-center mb-4 text-[#4e56c0] text-2xl">
        <MessageOutlined />
      </div>
      <h3 className="text-base font-semibold text-gray-800 mb-1">No Ticket Selected</h3>
      <p className="text-sm text-gray-500 max-w-xs">
        Select a ticket from the list to view details and reply.
      </p>
    </div>
  );
}

// ===== Component ส่วนหัวของตั๋ว =====
function TicketHeader({ ticket, onCloseTicket, closeModalOpen, onCloseModal, onConfirmClose }: TicketHeaderProps) {
  return (
    <div className="h-16 border-b flex items-center justify-between px-6 shrink-0 bg-white">
      <div className="flex flex-row gap-3 items-center min-w-0">
        <span className="text-xs font-mono font-bold text-gray-600 bg-gray-100 px-2.5 py-1 rounded">
          {ticket.ticketNo}
        </span>
        <h1 className="text-base font-bold text-gray-800 truncate">
          {ticket.title}
        </h1>
      </div>

      <div className="flex items-center gap-2">
        {ticket.status !== 'Closed' && (
          <Button
            type="primary"
            id="chat-close-btn"
            danger
            onClick={onCloseTicket}
            className="rounded-lg font-medium"
          >
            Close Ticket
          </Button>
        )}
        <CloseTicketModal open={closeModalOpen} onClose={onCloseModal} onConfirm={onConfirmClose} />
      </div>
    </div>
  );
}

// ===== Component แถบข้อมูลลูกค้าและ metadata =====
function TicketMetaBar({ ticket }: { ticket: Ticket }) {
  const statusCfg = getStatusConfig(ticket.status);
  const priorityColor = getPriorityColor(ticket.priority);

  return (
    <div className="flex items-center gap-3 px-6 py-2.5 border-b border-gray-100 shrink-0 text-sm bg-gray-50">
      <span className="text-gray-400">Customer:</span>
      <span className="font-semibold text-gray-700">{ticket.customer}</span>
      <span className="text-gray-200">|</span>
      <span className="text-gray-400">Category:</span>
      <span className="font-medium text-gray-700">{ticket.category}</span>
      <span className="text-gray-200">|</span>
      <span className="text-gray-400">Priority:</span>
      <Tag color={priorityColor} className="border-0 px-2 py-0 rounded text-xs font-semibold m-0">
        {ticket.priority}
      </Tag>
      <span className="text-gray-200">|</span>
      <span className="text-gray-400">Status:</span>
      <span
        className="text-xs font-bold px-2 py-0.5 rounded-full"
        style={{ color: statusCfg.color, backgroundColor: statusCfg.bg }}
      >
        {ticket.status}
      </span>
    </div>
  );
}

// ===== Component ข้อความเริ่มต้นจากลูกค้า =====
function CustomerMessage({ ticket }: { ticket: Ticket }) {
  return (
    <div className="flex justify-start">
      <div className="bg-white border border-gray-200 rounded-lg p-4 max-w-[80%] shadow-sm">
        <div className="flex justify-between items-center gap-4 mb-2">
          <span className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
            <UserOutlined className="text-[#4e56c0]" />
            {ticket.customer} (Customer)
          </span>
          <span className="text-[10px] text-gray-400">
            {dayjs(ticket.created_at).format('DD MMM YYYY, HH:mm')}
          </span>
        </div>
        <p className="text-sm text-gray-700 whitespace-pre-line leading-relaxed">
          {ticket.description}
        </p>
      </div>
    </div>
  );
}

// ===== Component ข้อความตอบกลับตัวอย่างจากเจ้าหน้าที่ =====
function AgentMessage({ ticket }: { ticket: Ticket }) {
  if (ticket.status === 'Open') return null;

  return (
    <div className="flex justify-end">
      <div className="bg-[#4e56c0] text-white rounded-lg p-4 max-w-[80%] shadow-sm">
        <div className="flex justify-between items-center gap-4 mb-2">
          <span className="text-xs font-bold text-indigo-100 flex items-center gap-1.5">
            <CustomerServiceOutlined />
            Admin Support (You)
          </span>
          <span className="text-[10px] text-indigo-200">
            {dayjs(ticket.created_at).add(2, 'hour').format('DD MMM YYYY, HH:mm')}
          </span>
        </div>
        <p className="text-sm leading-relaxed">
          Hello {ticket.customer}, thank you for contacting us. I have reviewed your ticket regarding "{ticket.title}" and changed the status to "{ticket.status}". I am currently investigating the issue and will get back to you shortly.
        </p>
      </div>
    </div>
  );
}

// ===== ปิดการ Reply ถ้าอยู่สถานะ Closed =====
function noMoreReply(ticket: Ticket | null) {
  if (!ticket) return false;
  return ticket.status === 'Closed';
}

// ===== Component กล่องพิมพ์ข้อความตอบกลับ =====
function ReplyComposer({ replyText, onReplyTextChange, onSendReply, ticket }: ReplyComposerProps) {
  const isClosed = noMoreReply(ticket);

  return (
    <div className="p-4 border-t bg-white flex gap-2.5 items-center shrink-0">
      <Button
        disabled={isClosed}
        className="rounded-lg h-10 w-10 flex items-center justify-center shrink-0 border-gray-200 hover:border-[#4e56c0] hover:text-[#4e56c0]"
      >
        <PaperClipOutlined />
      </Button>
      <TextArea
        disabled={isClosed}
        value={replyText}
        onChange={(e) => onReplyTextChange(e.target.value)}
        placeholder={isClosed ? "Cannot reply to closed ticket" : "Type your message here to reply..."}
        autoSize={{ minRows: 1, maxRows: 4 }}
        className="rounded-lg border-gray-200 hover:border-[#4e56c0] focus:border-[#4e56c0] py-2 px-3 text-sm"
      />
      <Button
        disabled={isClosed}
        type="primary"
        icon={<SendOutlined />}
        onClick={onSendReply}
        className="dis-send-btn rounded-lg h-10 px-5 font-semibold bg-[#4e56c0] hover:bg-[#4249aa] border-0 shrink-0 disabled:bg-gray-100 disabled:text-gray-400 disabled:border-gray-200"
      >
        Send
      </Button>
    </div>
  );
}

// ===== Component หลักของหน้าต่างสนทนา =====
const Chatwindow: React.FC<ChatwindowProps> = ({ ticket, onReplySent, onCloseTicketConfirm }) => {
  // ===== State สำหรับ modal ปิดตั๋ว และข้อความตอบกลับ =====
  const [closeModalOpen, setCloseModalOpen] = useState(false);
  const [replyText, setReplyText] = useState('');

  // ===== Event handlers ของหน้าต่างสนทนา =====
  const handleCloseTicket = () => setCloseModalOpen(true);
  const handleCloseModal = () => setCloseModalOpen(false);
  const handleConfirmClose = (reason: string) => {
    if (ticket && onCloseTicketConfirm) {
      onCloseTicketConfirm(ticket.id, reason);
    }
    setCloseModalOpen(false);
  };
  const handleSendReply = () => {
    if (replyText.trim() && !noMoreReply(ticket) && ticket) {
      if (ticket.status === 'Open' && onReplySent) {
        onReplySent(ticket.id);
      }
      setReplyText('');
    }
  };

  if (!ticket) return <EmptyTicketState />;

  return (
    <div className="h-full w-full flex flex-col bg-white">
      {/* ===== ส่วนหัวตั๋ว ===== */}
      <TicketHeader
        ticket={ticket}
        onCloseTicket={handleCloseTicket}
        closeModalOpen={closeModalOpen}
        onCloseModal={handleCloseModal}
        onConfirmClose={handleConfirmClose}
      />

      {/* ===== แถบข้อมูลประกอบตั๋ว ===== */}
      <TicketMetaBar ticket={ticket} />

      {/* ===== ประวัติการสนทนา ===== */}
      <div className="flex-1 overflow-y-auto p-6 bg-gray-50/70 space-y-5">
        <CustomerMessage ticket={ticket} />
        <AgentMessage ticket={ticket} />
      </div>

      {/* ===== กล่องตอบกลับ ===== */}
      <ReplyComposer
        replyText={replyText}
        onReplyTextChange={setReplyText}
        onSendReply={handleSendReply}
        ticket={ticket}
      />
    </div>
  );
};

export default Chatwindow;
