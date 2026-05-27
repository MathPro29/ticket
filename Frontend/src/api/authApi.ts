import api from "./axios";

export interface LoginResponse {
	data: {
		accessToken: string;
		refreshToken: string;
		user: {
			id: number;
			username: string;
			email: string;
			roleId: number;
			role?: {
				roleName: string;
			};
		};
	};
}

export interface MeResponse {
	data: {
		id: number;
		username: string;
		email: string;
		roleId: number;
		role?: {
			roleName: string;
		};
	};
}

export const loginUser = async (email: string, password: string): Promise<LoginResponse> => {
	const response = await api.post("/auth/login", { email, password });
	return response.data;
};

export const loginAdmin = async (email: string, password: string): Promise<LoginResponse> => {
	const response = await api.post("/admin/login", { email, password });
	return response.data;
};

export const getMe = async (): Promise<MeResponse> => {
	const response = await api.get("/auth/me");
	return response.data;
};
