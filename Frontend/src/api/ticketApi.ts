import api from "./axios";
import type { Ticket } from "../types/ticket";

export interface CleanHistoryMessage {
	id: number;
	createdAt: string;
	userId: number;
	userEmail: string;
	ticketDescription: string;
	attachmentsR2?: string;
	attachmentsGdrive?: string;
	action: string;
	closedReason?: string;
	user?: {
		id: number;
		username: string;
		email: string;
	};
}

export interface TicketHistoryResponse {
	ticketTitle: string;
	ticketNumber: string;
	closedReason?: string;
	histories: CleanHistoryMessage[];
}

export interface CreateTicketData {
	title: string;
	description: string;
	categoryId: number;
	priorityId: number;
	statusId: number;
	userId: number;
	file?: File | null;
	link?: string;
}

export const getTickets = async (): Promise<Ticket[]> => {
	const response = await api.get("/ticket/my");
	return response.data.data;
};

export const getAdminTickets = async (): Promise<Ticket[]> => {
	const response = await api.get("/ticket/admin");
	return response.data.data;
};

export const getTicketById = async (id: number, isAdmin: boolean): Promise<Ticket> => {
	const prefix = isAdmin ? "/ticket/admin" : "/ticket/my";
	const response = await api.get(`${prefix}/${id}`);
	return response.data.data;
};

export const createTicket = async (data: CreateTicketData): Promise<Ticket> => {
	const formData = new FormData();
	formData.append("title", data.title);
	formData.append("description", data.description);
	formData.append("categoryId", String(data.categoryId));
	formData.append("priorityId", String(data.priorityId));
	formData.append("statusId", String(data.statusId));
	formData.append("userId", String(data.userId));
	if (data.file) {
		formData.append("file", data.file);
	}
	if (data.link) {
		formData.append("link", data.link);
	}
	const response = await api.post("/ticket/my/", formData, {
		headers: {
			"Content-Type": "multipart/form-data",
		},
	});
	return response.data.data;
};

export const getTicketHistory = async (id: number, isAdmin: boolean): Promise<TicketHistoryResponse> => {
	const prefix = isAdmin ? "/ticket/admin" : "/ticket/my";
	const response = await api.get(`${prefix}/${id}/history`);
	return response.data.data;
};

export const addHistoryMessage = async (
	id: number,
	isAdmin: boolean,
	description: string,
	file?: File | null,
	link?: string
): Promise<CleanHistoryMessage> => {
	const prefix = isAdmin ? "/ticket/admin" : "/ticket/my";
	const formData = new FormData();
	formData.append("description", description);
	if (file) {
		formData.append("file", file);
	}
	if (link) {
		formData.append("link", link);
	}

	const response = await api.post(`${prefix}/${id}/history`, formData, {
		headers: {
			"Content-Type": "multipart/form-data",
		},
	});
	return response.data.data;
};

export const updateTicketStatus = async (
	id: number,
	isAdmin: boolean,
	statusId: number,
	closedReason?: string
): Promise<Ticket> => {
	const prefix = isAdmin ? "/ticket/admin" : "/ticket/my";
	const response = await api.put(`${prefix}/${id}/status`, {
		statusId,
		closedReason,
	});
	return response.data.data;
};
