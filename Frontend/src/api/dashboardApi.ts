import api from "./axios";

export interface AdminDashboardData {
	totalTickets: number;
	totalUsers: number;
	totalAdmins: number;
	totalClosedTickets: number;
	totalOpenTickets: number;
	totalPendingTickets: number;
	totalResolvedTickets: number;
}

export interface UserDashboardData {
	totalTickets: number;
	totalClosedTickets: number;
	totalOpenTickets: number;
	totalPendingTickets: number;
	totalResolvedTickets: number;
}

export const getAdminDashboard = async (): Promise<AdminDashboardData> => {
	const response = await api.get("/admin/dashboard");
	return response.data.data;
};

export const getUserDashboard = async (): Promise<UserDashboardData> => {
	const response = await api.get("/ticket/my/dashboard");
	return response.data.data;
};
