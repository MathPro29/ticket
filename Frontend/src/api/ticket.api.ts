import apiClient from './client';
import { API_ENDPOINTS } from '@/constants';
import type {
  ApiResponse,
  TicketCreateRequest,
  TicketHistoryResponse,
  TicketStatusUpdateRequest,
} from '@/types';

// Raw backend shape. Keep it close to the HTTP layer so UI code never depends on backend naming.
export type RawTicket = {
  id: number;
  ticketNumber?: string;
  subject?: string;
  title?: string;
  description?: string;
  userId?: number;
  categoryId?: number;
  priorityId?: number;
  statusId?: number;
  createdAt?: string;
  updatedAt?: string;
  closedReason?: string;
  attachments?: Array<{ filePath?: string }>;
  user?: {
    firstName?: string;
    lastName?: string;
    email?: string;
  };
  category?: {
    categoryName?: string;
  } | string;
  priority?: {
    priorityName?: string;
  } | string;
  status?: {
    statusName?: string;
  } | string;
};

function ticketEndpoint(isAdmin: boolean) {
  return isAdmin ? API_ENDPOINTS.TICKETS.ADMIN : API_ENDPOINTS.TICKETS.MY;
}

function ticketDetailEndpoint(ticketId: number | string, isAdmin: boolean) {
  return isAdmin
    ? API_ENDPOINTS.TICKETS.ADMIN_DETAIL(String(ticketId))
    : API_ENDPOINTS.TICKETS.MY_DETAIL(String(ticketId));
}

function ticketHistoryEndpoint(ticketId: number | string, isAdmin: boolean) {
  return isAdmin
    ? API_ENDPOINTS.TICKETS.ADMIN_HISTORY(String(ticketId))
    : API_ENDPOINTS.TICKETS.MY_HISTORY(String(ticketId));
}

function multipartConfig(payload: unknown) {
  return payload instanceof FormData
    ? { headers: { 'Content-Type': 'multipart/form-data' } }
    : undefined;
}

// API layer: only builds URLs and performs HTTP requests.
export const ticketApi = {
  async list(isAdmin: boolean) {
    return apiClient.get<ApiResponse<RawTicket[]>>(ticketEndpoint(isAdmin));
  },

  async getById(ticketId: number | string, isAdmin: boolean) {
    return apiClient.get<ApiResponse<RawTicket>>(ticketDetailEndpoint(ticketId, isAdmin));
  },

  async create(payload: TicketCreateRequest | FormData, isAdmin: boolean) {
    return apiClient.post<ApiResponse<RawTicket>>(
      ticketEndpoint(isAdmin),
      payload,
      multipartConfig(payload)
    );
  },

  async updateStatus(
    ticketId: number | string,
    payload: TicketStatusUpdateRequest,
    isAdmin: boolean
  ) {
    return apiClient.put<ApiResponse<RawTicket>>(
      ticketDetailEndpoint(ticketId, isAdmin),
      payload
    );
  },

  async getHistory(ticketId: number | string, isAdmin: boolean) {
    return apiClient.get<ApiResponse<TicketHistoryResponse>>(
      ticketHistoryEndpoint(ticketId, isAdmin)
    );
  },

  async addHistory(
    ticketId: number | string,
    payload: { description: string; link?: string } | FormData,
    isAdmin: boolean
  ) {
    return apiClient.post<ApiResponse<unknown>>(
      ticketHistoryEndpoint(ticketId, isAdmin),
      payload,
      multipartConfig(payload)
    );
  },
};
