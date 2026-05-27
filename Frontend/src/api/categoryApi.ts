import api from "./axios";

export interface Category {
	id: number;
	categoryName: string;
}

export const getCategories = async (): Promise<Category[]> => {
	const response = await api.get("/category/");
	return response.data.data;
};
