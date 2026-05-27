export interface Ticket {
  id: number;
  ticketNumber: string;
  userId: number;
  categoryId: number;
  priorityId: number;
  statusId: number;
  subject: string;
  description: string;
  closedReason: string;
  category?: {
    categoryName?: string;
  } | string | null;
  priority?: {
    priorityName?: string;
  } | string | null;
  status?: {
    statusName?: string;
  } | string | null;
}
