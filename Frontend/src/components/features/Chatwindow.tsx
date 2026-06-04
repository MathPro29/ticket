import React, { useRef, useState } from 'react';
import {
  CloseOutlined,
  CustomerServiceOutlined,
  FileOutlined,
  LinkOutlined,
  MessageOutlined,
  PaperClipOutlined,
  SendOutlined,
  UserOutlined,
  VideoCameraOutlined,
} from '@ant-design/icons';
import { Button, Input, Tag } from 'antd';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';

import { ticketService } from '@/services';
import { useAuthStore } from '@/store';
import type { Ticket, TicketHistoryMessage, TicketHistoryResponse } from '@/types';
import { RefreshButton } from '@/components/global';

import CloseTicketModal from './CloseTicketModal';

const { TextArea } = Input;

interface ChatwindowProps {
  ticket: Ticket | null;
  onReplySent?: (ticketId: number, message: string, files?: File[], link?: string) => Promise<void> | void;
  onCloseTicketConfirm?: (ticketId: number, reason: string) => Promise<void> | void;
}

interface TicketHeaderProps {
  ticket: Ticket;
  onCloseTicket: () => void;
  closeModalOpen: boolean;
  onCloseModal: () => void;
  onConfirmClose: (reason: string) => void;
  onRefresh: () => void;
}

interface ReplyComposerProps {
  replyText: string;
  onReplyTextChange: (value: string) => void;
  onSendReply: () => void;
  ticket: Ticket;
  selectedFiles: File[];
  onFilesSelect: (files: File[]) => void;
  gdriveLink: string;
  onGdriveLinkChange: (value: string) => void;
  showAttachmentPanel: boolean;
  onToggleAttachmentPanel: (value: boolean) => void;
}

interface MessageAttachmentsProps {
  message: TicketHistoryMessage;
  isDarkBg?: boolean;
}

interface ChatMessageBubbleProps {
  message: TicketHistoryMessage;
  customerName: string;
  isCustomer: boolean;
}

const STATUS_CONFIG: Record<string, { color: string; bg: string }> = {
  Open: { color: '#f43f5e', bg: '#fff1f2' },
  'In Progress': { color: '#3b82f6', bg: '#eff6ff' },
  Closed: { color: '#10b981', bg: '#ecfdf5' },
};

const PRIORITY_CONFIG: Record<string, string> = {
  High: '#ef4444',
  Medium: '#f59e0b',
  Low: '#6366f1',
};

function getStatusConfig(status: string) {
  return STATUS_CONFIG[status] || { color: '#8c8c8c', bg: '#f5f5f5' };
}

function getPriorityColor(priority: string) {
  return PRIORITY_CONFIG[priority] || 'default';
}

function isTicketClosed(ticket: Ticket | null) {
  return ticket?.status === 'Closed';
}

function getAttachmentLinks(attachments?: string) {
  return attachments?.split(',').filter(Boolean) ?? [];
}

function formatFileSize(file: File) {
  return `${(file.size / 1024 / 1024).toFixed(2)} MB`;
}

function EmptyTicketState() {
  return (
    <div className="h-full w-full flex flex-col items-center justify-center bg-slate-50/50 p-8 text-center">
      <div className="w-14 h-14 bg-indigo-50 rounded-xl flex items-center justify-center mb-4 text-indigo-500 text-2xl">
        <MessageOutlined />
      </div>
      <h3 className="text-base font-semibold text-slate-800 mb-1">No Ticket Selected</h3>
      <p className="text-sm text-slate-400 max-w-xs">
        Select a ticket from the list to view details and reply.
      </p>
    </div>
  );
}



function TicketHeader({
  ticket,
  onCloseTicket,
  closeModalOpen,
  onCloseModal,
  onConfirmClose,
  onRefresh,
}: TicketHeaderProps) {
  return (
    <div className="h-16 border-b border-slate-200 flex items-center justify-between px-6 shrink-0 bg-white">
      <div className="flex flex-row gap-3 items-center min-w-0">
        <span className="text-xs font-mono font-bold text-indigo-600/80 bg-indigo-50 px-2.5 py-1 rounded-md">
          {ticket.ticketNo}
        </span>
        <h1 className="text-base font-bold text-slate-800 truncate">{ticket.title}</h1>
      </div>

      <div className="flex items-center gap-2">
        {/* Refresh button */}
        <RefreshButton onClick={onRefresh} />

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

function TicketMetaBar({ ticket }: { ticket: Ticket }) {
  const statusCfg = getStatusConfig(ticket.status);
  const priorityColor = getPriorityColor(ticket.priority);

  return (
    <div className="flex items-center gap-3 px-6 py-2.5 border-b border-slate-100 shrink-0 text-sm bg-slate-50/80">
      <span className="text-slate-400">Customer:</span>
      <span className="font-semibold text-slate-700">{ticket.customer}</span>
      <span className="text-slate-200">|</span>
      <span className="text-slate-400">Category:</span>
      <span className="font-medium text-slate-700">{ticket.category}</span>
      <span className="text-slate-200">|</span>
      <span className="text-slate-400">Priority:</span>
      <Tag color={priorityColor} className="border-0 px-2 py-0 rounded text-xs font-semibold m-0">
        {ticket.priority}
      </Tag>
      <span className="text-slate-200">|</span>
      <span className="text-slate-400">Status:</span>
      <span
        className="text-xs font-bold px-2 py-0.5 rounded-full"
        style={{ color: statusCfg.color, backgroundColor: statusCfg.bg }}
      >
        {ticket.status}
      </span>
    </div>
  );
}

function MessageAttachments({ message, isDarkBg = false }: MessageAttachmentsProps) {
  const r2Files = getAttachmentLinks(message.attachmentsR2);
  const gdriveFiles = getAttachmentLinks(message.attachmentsGdrive);

  if (r2Files.length === 0 && gdriveFiles.length === 0) {
    return null;
  }

  const itemClass = isDarkBg
    ? 'bg-indigo-700/60 border border-indigo-500/40 text-indigo-100 hover:text-white hover:bg-indigo-800 transition-colors'
    : 'bg-slate-50 border border-slate-200 text-indigo-600 hover:text-indigo-800 hover:bg-slate-100 transition-colors';

  return (
    <div className={`mt-3 pt-2 border-t flex flex-col gap-1.5 ${isDarkBg ? 'border-indigo-500/30' : 'border-slate-100'}`}>
      {r2Files.map((file, index) => {
        const fileName = file.substring(file.lastIndexOf('/') + 1) || `Attachment ${index + 1}`;

        return (
          <a
            key={`r2-${index}`}
            href={file}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium w-fit max-w-full truncate ${itemClass}`}
          >
            <FileOutlined className="shrink-0" />
            <span className="truncate">{fileName}</span>
          </a>
        );
      })}

      {gdriveFiles.map((file, index) => (
        <a
          key={`gdrive-${index}`}
          href={file}
          target="_blank"
          rel="noopener noreferrer"
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium w-fit max-w-full truncate ${itemClass}`}
        >
          <VideoCameraOutlined className="shrink-0" />
          <span className="truncate">Google Drive Video</span>
        </a>
      ))}
    </div>
  );
}

function ChatMessageBubble({ message, customerName, isCustomer }: ChatMessageBubbleProps) {
  const wrapperClass = isCustomer ? 'flex justify-start' : 'flex justify-end';
  const bubbleClass = isCustomer
    ? 'bg-white border border-slate-200 rounded-xl p-4 max-w-[85%] shadow-sm'
    : 'bg-indigo-600 text-white rounded-xl p-4 max-w-[85%] shadow-sm';
  const titleClass = isCustomer
    ? 'text-xs font-bold text-slate-700 flex items-center gap-1.5'
    : 'text-xs font-bold text-indigo-100 flex items-center gap-1.5';
  const timeClass = isCustomer ? 'text-[10px] text-gray-400' : 'text-[10px] text-indigo-200';
  const descriptionClass = isCustomer
    ? 'text-sm text-gray-700 whitespace-pre-line leading-relaxed'
    : 'text-sm leading-relaxed whitespace-pre-line';

  return (
    <div className={wrapperClass}>
      <div className={bubbleClass}>
        <div className="flex justify-between items-center gap-4 mb-2">
          <span className={titleClass}>
            {isCustomer ? <UserOutlined className="text-indigo-500" /> : <CustomerServiceOutlined />}
            {isCustomer ? `${customerName} (Customer)` : `Support (${message.userEmail})`}
          </span>
          <span className={timeClass}>{dayjs(message.createdAt).format('DD MMM YYYY, HH:mm')}</span>
        </div>

        <p className={descriptionClass}>{message.ticketDescription}</p>
        <MessageAttachments message={message} isDarkBg={!isCustomer} />
      </div>
    </div>
  );
}

function TicketMessages({
  historyData,
  isLoading,
  ticket,
}: {
  historyData?: TicketHistoryResponse;
  isLoading: boolean;
  ticket: Ticket;
}) {
  if (isLoading) {
    return <div className="text-center text-gray-500 text-sm">Loading message history...</div>;
  }

  if (!historyData?.histories?.length) {
    return <div className="text-center text-gray-400 text-sm">No messages yet.</div>;
  }

  return (
    <>
      {historyData.histories.map((message) => (
        <ChatMessageBubble
          key={message.id}
          message={message}
          customerName={ticket.customer}
          isCustomer={message.userId === ticket.userId}
        />
      ))}
    </>
  );
}

function ReplyComposer({
  replyText,
  onReplyTextChange,
  onSendReply,
  ticket,
  selectedFiles,
  onFilesSelect,
  gdriveLink,
  onGdriveLinkChange,
  showAttachmentPanel,
  onToggleAttachmentPanel,
}: ReplyComposerProps) {
  const isClosed = isTicketClosed(ticket);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const hasAnyAttachment = selectedFiles.length > 0 || gdriveLink.trim() !== '';

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      onFilesSelect([...selectedFiles, ...Array.from(e.target.files)]);
    }
    e.target.value = '';
  };

  const removeFile = (indexToRemove: number) => {
    onFilesSelect(selectedFiles.filter((_, index) => index !== indexToRemove));
  };

  return (
    <div className="border-t border-slate-200 bg-white flex flex-col shrink-0">
      {showAttachmentPanel && (
        <div className="px-5 py-4 bg-slate-50 border-b border-slate-200 flex flex-col gap-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Attachments Menu
            </span>
            <Button
              type="text"
              size="small"
              icon={<CloseOutlined style={{ fontSize: '10px' }} />}
              onClick={() => onToggleAttachmentPanel(false)}
              className="flex items-center justify-center hover:bg-slate-250 rounded"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-slate-700">Local Files</span>

              {selectedFiles.length > 0 && (
                <div className="flex flex-col gap-1.5 mb-2 max-h-28 overflow-y-auto pr-1">
                  {selectedFiles.map((file, index) => (
                    <div
                      key={`${file.name}-${index}`}
                      className="flex items-center justify-between bg-indigo-50/50 border border-indigo-100 px-3 py-1.5 rounded-lg h-9"
                    >
                      <div className="flex items-center gap-2 text-xs font-medium text-slate-700 min-w-0">
                        <FileOutlined className="text-indigo-500 shrink-0 text-sm" />
                        <span className="truncate max-w-[150px] font-semibold">{file.name}</span>
                        <span className="text-slate-400 shrink-0">({formatFileSize(file)})</span>
                      </div>
                      <Button
                        type="text"
                        size="small"
                        danger
                        icon={<CloseOutlined style={{ fontSize: '10px' }} />}
                        onClick={() => removeFile(index)}
                        className="flex items-center justify-center hover:bg-red-50 rounded"
                      />
                    </div>
                  ))}
                </div>
              )}

              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                disabled={isClosed}
                multiple
              />
              <Button
                icon={<PaperClipOutlined />}
                onClick={() => fileInputRef.current?.click()}
                className="w-full text-left justify-start rounded-lg border-dashed border-slate-300 hover:border-indigo-500 hover:text-indigo-600 h-9 font-medium"
              >
                Add local files...
              </Button>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-slate-700">Google Drive Video (Optional)</span>
              <div className="relative flex items-center">
                <Input
                  prefix={<LinkOutlined className="text-slate-400" />}
                  placeholder="https://drive.google.com/..."
                  value={gdriveLink}
                  onChange={(e) => onGdriveLinkChange(e.target.value)}
                  className="rounded-lg border-slate-200 h-9 text-xs pr-8"
                />
                {gdriveLink.trim() !== '' && (
                  <Button
                    type="text"
                    size="small"
                    danger
                    icon={<CloseOutlined style={{ fontSize: '10px' }} />}
                    onClick={() => onGdriveLinkChange('')}
                    className="absolute right-1.5 flex items-center justify-center rounded hover:bg-red-50"
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="p-4 flex gap-2.5 items-center">
        <Button
          disabled={isClosed}
          onClick={() => onToggleAttachmentPanel(!showAttachmentPanel)}
          className={`rounded-lg h-10 w-10 flex items-center justify-center shrink-0 border-slate-200 ${
            showAttachmentPanel || hasAnyAttachment
              ? 'text-indigo-600 bg-indigo-50 border-indigo-300 hover:border-indigo-400 hover:text-indigo-750'
              : 'hover:border-indigo-400 hover:text-indigo-600'
          }`}
        >
          <PaperClipOutlined className="text-base" />
        </Button>

        <TextArea
          disabled={isClosed}
          value={replyText}
          onChange={(e) => onReplyTextChange(e.target.value)}
          placeholder={isClosed ? 'Cannot reply to closed ticket' : 'Type your message here to reply...'}
          autoSize={{ minRows: 1, maxRows: 4 }}
          className="rounded-lg border-slate-200 hover:border-indigo-400 focus:border-indigo-500 py-2 px-3 text-sm flex-1"
        />
        <Button
          disabled={isClosed || (!replyText.trim() && selectedFiles.length === 0 && !gdriveLink.trim())}
          type="primary"
          icon={<SendOutlined />}
          onClick={onSendReply}
          className="dis-send-btn rounded-lg h-10 px-5 font-semibold bg-indigo-600 hover:bg-indigo-700 border-0 shrink-0 disabled:bg-slate-100 disabled:text-slate-400 disabled:border-slate-200"
        >
          Send
        </Button>
      </div>
    </div>
  );
}

const Chatwindow: React.FC<ChatwindowProps> = ({ ticket, onReplySent, onCloseTicketConfirm }) => {
  const [closeModalOpen, setCloseModalOpen] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [gdriveLink, setGdriveLink] = useState('');
  const [showAttachmentPanel, setShowAttachmentPanel] = useState(false);

  const roles = useAuthStore((state) => state.roles);
  const isAdmin = roles.includes('admin') || roles.includes('superadmin');

  const { data: historyData, isLoading, refetch } = useQuery<TicketHistoryResponse>({
    queryKey: ['ticket-history', ticket?.id, isAdmin],
    queryFn: () => {
      if (!ticket) {
        return Promise.reject(new Error('No ticket selected'));
      }

      return ticketService.getHistory(ticket.id, isAdmin);
    },
    enabled: !!ticket?.id,
  });

  const handleCloseTicket = () => setCloseModalOpen(true);
  const handleCloseModal = () => setCloseModalOpen(false);

  const handleConfirmClose = (reason: string) => {
    if (ticket && onCloseTicketConfirm) {
      void onCloseTicketConfirm(ticket.id, reason);
    }
    setCloseModalOpen(false);
  };

  const handleSendReply = () => {
    const trimmedReply = replyText.trim();
    const trimmedGdriveLink = gdriveLink.trim();

    if ((!trimmedReply && selectedFiles.length === 0 && !trimmedGdriveLink) || isTicketClosed(ticket) || !ticket) {
      return;
    }

    if (onReplySent) {
      void onReplySent(ticket.id, trimmedReply, selectedFiles, trimmedGdriveLink);
    }

    setReplyText('');
    setSelectedFiles([]);
    setGdriveLink('');
    setShowAttachmentPanel(false);
  };

  if (!ticket) {
    return <EmptyTicketState />;
  }

  return (
    <div className="h-full w-full flex flex-col bg-white">
      <TicketHeader
        ticket={ticket}
        onCloseTicket={handleCloseTicket}
        closeModalOpen={closeModalOpen}
        onCloseModal={handleCloseModal}
        onConfirmClose={handleConfirmClose}
        onRefresh={() => refetch()}
      />

      <TicketMetaBar ticket={ticket} />

      {ticket.status === 'Closed' && (
        <div className="mx-6 mt-4 p-4 bg-red-50 border-l-4 border-red-500 rounded-lg text-sm text-red-700 shrink-0">
          <div className="font-bold mb-1">Ticket is Closed</div>
          <div className="mb-1"><strong>Reason:</strong> {ticket.closedReason || 'No reason specified'}</div>
          {ticket.updatedAt && (
            <div className="text-xs text-red-500">
              <strong>Closed At:</strong> {dayjs(ticket.updatedAt).format('DD MMM YYYY, HH:mm')}
            </div>
          )}
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50 space-y-5">
        <TicketMessages historyData={historyData} isLoading={isLoading} ticket={ticket} />
      </div>

      <ReplyComposer
        replyText={replyText}
        onReplyTextChange={setReplyText}
        onSendReply={handleSendReply}
        ticket={ticket}
        selectedFiles={selectedFiles}
        onFilesSelect={setSelectedFiles}
        gdriveLink={gdriveLink}
        onGdriveLinkChange={setGdriveLink}
        showAttachmentPanel={showAttachmentPanel}
        onToggleAttachmentPanel={setShowAttachmentPanel}
      />
    </div>
  );
};

export default Chatwindow;
