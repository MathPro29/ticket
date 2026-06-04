import { ticketApi } from '@/api/ticket.api';
import { mapTicket } from '@/mappers/ticket.mapper';
import type {
  Ticket,
  TicketCreateRequest,
  TicketHistoryResponse,
  TicketStatusUpdateRequest,
} from '@/types';

// Service layer: application use cases that pages/components call.
// Keep UI components away from URLs, axios responses, and backend DTO details.
export const ticketService = {
  async listTickets(isAdmin: boolean): Promise<Ticket[]> {
    const response = await ticketApi.list(isAdmin);
    return (response.data.data || []).map(mapTicket);
  },

  async getTicket(ticketId: number | string, isAdmin: boolean): Promise<Ticket> {
    const response = await ticketApi.getById(ticketId, isAdmin);
    return mapTicket(response.data.data);
  },

  async createTicket(payload: TicketCreateRequest | FormData, isAdmin: boolean): Promise<Ticket> {
    const response = await ticketApi.create(payload, isAdmin);
    return mapTicket(response.data.data);
  },

  async updateStatus(
    ticketId: number | string,
    payload: TicketStatusUpdateRequest,
    isAdmin: boolean
  ): Promise<Ticket> {
    const response = await ticketApi.updateStatus(ticketId, payload, isAdmin);
    return mapTicket(response.data.data);
  },

  async getHistory(
    ticketId: number | string,
    isAdmin: boolean
  ): Promise<TicketHistoryResponse> {
    const response = await ticketApi.getHistory(ticketId, isAdmin);
    return response.data.data;
  },

  async addHistory(
    ticketId: number | string,
    payload: { description: string; link?: string } | FormData,
    isAdmin: boolean
  ) {
    const response = await ticketApi.addHistory(ticketId, payload, isAdmin);
    return response.data.data;
  },
};
