import dayjs from 'dayjs';
import type { Ticket } from '@/types';
import type { RawTicket } from '@/api/ticket.api';

function normalizeStatus(status: string | undefined | null): string {
  if (!status) return 'Open';
  const lower = status.toLowerCase();
  if (lower === 'open') return 'Open';
  if (lower === 'in progress' || lower === 'in_progress') return 'In Progress';
  if (lower === 'closed') return 'Closed';
  return status;
}

function normalizePriority(priority: string | undefined | null): string {
  if (!priority) return 'Low';
  const lower = priority.toLowerCase();
  if (lower === 'low') return 'Low';
  if (lower === 'medium') return 'Medium';
  if (lower === 'high') return 'High';
  return priority;
}

// Mapper layer: converts backend DTOs into the UI-friendly Ticket model.
export function mapTicket(raw: RawTicket): Ticket {
  const customerName = [raw.user?.firstName, raw.user?.lastName].filter(Boolean).join(' ').trim();
  const attachment = (raw.attachments ?? [])
    .map((item) => item.filePath)
    .filter(Boolean)
    .join(',');

  const rawStatus =
    typeof raw.status === 'string'
      ? raw.status
      : raw.status?.statusName || 'Open';

  const rawPriority =
    typeof raw.priority === 'string'
      ? raw.priority
      : raw.priority?.priorityName || 'Low';

  return {
    id: raw.id,
    ticketNo: raw.ticketNumber || `CS-${String(raw.id).padStart(4, '0')}`,
    title: raw.subject || raw.title || '-',
    description: raw.description || '',
    status: normalizeStatus(rawStatus),
    statusId: raw.statusId,
    priority: normalizePriority(rawPriority),
    priorityId: raw.priorityId,
    category:
      typeof raw.category === 'string'
        ? raw.category
        : raw.category?.categoryName || 'General',
    categoryId: raw.categoryId,
    customer: customerName || raw.user?.email || 'Unknown',
    userId: raw.userId,
    createdAt: raw.createdAt,
    created_at: raw.createdAt ? dayjs(raw.createdAt).format('DD/MM/YYYY HH:mm') : '',
    attachment: attachment || undefined,
    closedReason: raw.closedReason,
    updatedAt: raw.updatedAt,
  };
}
