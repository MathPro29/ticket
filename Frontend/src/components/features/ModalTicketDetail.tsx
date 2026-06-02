import React from 'react';
import { Modal, Tag } from 'antd';
import { PaperClipIcon } from '@heroicons/react/24/outline';
import { Button } from 'antd';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '@/constants';

interface Ticket {
  id: number;
  ticketNo: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  category: string;
  customer: string;
  created_at: string;
  attachment?: string;
}

interface ModalTicketDetailProps {
  ticket: Ticket | null;
  onClose: () => void;
}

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

const modalStyles = {
  mask: {
    backdropFilter: 'blur(4px)',
    background: 'rgba(0, 0, 0, 0.45)',
  },
  content: {
    borderRadius: '16px',
    padding: '0px',
    overflow: 'hidden',
  },
  header: {
    padding: '16px 24px',
    borderBottom: '1px solid #f3f4f6',
    marginBottom: '0px',
  },
  body: {
    padding: '20px 24px',
  },
  footer: {
    margin: '0px',
  },
};

const ModalTicketDetail: React.FC<ModalTicketDetailProps> = ({ ticket, onClose }) => {
  const navigate = useNavigate();

  if (!ticket) return null;

  const status = STATUS_CONFIG[ticket.status] || { color: '#8c8c8c', label: ticket.status };
  const priority = PRIORITY_CONFIG[ticket.priority] || { color: 'default', label: ticket.priority };

  const modalTitle = (
    <div className="flex items-center gap-3">
      <span className="text-xs font-mono font-bold bg-indigo-50 text-indigo-600 px-2.5 py-1 rounded-md">
        {ticket.ticketNo}
      </span>
      <span className="text-lg font-bold text-gray-800">Ticket Details</span>
    </div>
  );

  const footer = (
    <div className="flex justify-end gap-3 px-6 py-4 bg-gray-50 border-t border-gray-100">
      <Button>Update Status</Button>
      {/* ===== ไปหน้า Reply Tickets พร้อมเลือกตั๋วนี้ทันที ===== */}
      <Button type="primary" onClick={() => navigate(`${ROUTES.REPLY_TICKETS}?ticketId=${ticket.id}`)}>
        Reply
      </Button>
    </div>
  );


  return (
    <Modal
      title={modalTitle}
      open={!!ticket}
      onCancel={onClose}
      footer={footer}
      styles={modalStyles}
      centered
      width={520}
    >
      <div className="space-y-5">
         {/* Details Grid */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-4 pt-2 border-t border-gray-100">
          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-1">
              Customer
            </span>
            <span className="text-sm font-medium text-gray-800">{ticket.customer}</span>
          </div>

          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-1">
              Category
            </span>
            <span className="text-sm font-medium text-gray-800">{ticket.category}</span>
          </div>

          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-1">
              Status
            </span>
            <div className="mt-0.5">
              <Tag color={status.color} className="rounded-full px-2.5 py-0.5 text-xs font-medium border-0">
                {status.label}
              </Tag>
            </div>
          </div>

          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-1">
              Priority
            </span>
            <div className="mt-0.5">
              <Tag color={priority.color} className="rounded-md text-xs border-0 font-medium">
                {priority.label}
              </Tag>
            </div>
          </div>

          <div className="col-span-2">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-1">
              Created At
            </span>
            <span className="text-xs text-gray-500 font-medium">{ticket.created_at}</span>
          </div>
        </div>
        {/* Title */}
        <div>
          <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-1">
            Subject
          </label>
          <p className="text-base font-semibold text-gray-900 leading-snug">
            {ticket.title}
          </p>
        </div>

        {/* Description */}
        <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
          <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-1">
            Description
          </label>
          <p className="text-sm text-gray-700 whitespace-pre-line leading-relaxed">
            {ticket.description}
          </p>
        </div>

        {/* File Attachments */}
        <div>
          <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-1">
            File Attachments
          </label>
          <div className="mt-1 space-y-1.5">
            {ticket.attachment && ticket.attachment.trim() !== '' ? (
              ticket.attachment.split(',').map((file, index) => {
                const fileName = file.substring(file.lastIndexOf('/') + 1) || file;
                return (
                  <div key={index} className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100 hover:bg-gray-100 transition-colors w-fit">
                    <PaperClipIcon className="w-4 h-4 text-gray-500" />
                    <a href={file} target="_blank" rel="noopener noreferrer" className="text-sm text-indigo-600 hover:text-indigo-800 hover:underline font-medium max-w-xs truncate">
                      {fileName}
                    </a>
                  </div>
                );
              })
            ) : (
              <span className="text-xs text-gray-400 italic">No files attached</span>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default ModalTicketDetail;
