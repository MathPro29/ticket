import apiClient from './client';
import { API_ENDPOINTS } from '@/constants';
import type { ApiResponse, Category } from '@/types';

// API layer: category HTTP calls only.
export const categoryApi = {
  async list() {
    return apiClient.get<ApiResponse<Category[]>>(API_ENDPOINTS.CATEGORIES.LIST);
  },

  async getById(id: number | string) {
    return apiClient.get<ApiResponse<Category>>(API_ENDPOINTS.CATEGORIES.DETAIL(String(id)));
  },

  async create(payload: Pick<Category, 'categoryName'>) {
    return apiClient.post<ApiResponse<Category>>(API_ENDPOINTS.CATEGORIES.CREATE, payload);
  },

  async update(id: number | string, payload: Pick<Category, 'categoryName'>) {
    return apiClient.put<ApiResponse<Category>>(
      API_ENDPOINTS.CATEGORIES.UPDATE(String(id)),
      payload
    );
  },

  async remove(id: number | string) {
    return apiClient.delete<ApiResponse<{ deleted: boolean; categoryId: number }>>(
      API_ENDPOINTS.CATEGORIES.DELETE(String(id))
    );
  },
};
