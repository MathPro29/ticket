import { categoryApi } from '@/api/category.api';
import type { Category } from '@/types';

// Service layer: category use cases. Add business rules here if category logic grows.
export const categoryService = {
  async list(): Promise<Category[]> {
    const response = await categoryApi.list();
    return response.data.data || [];
  },

  async getById(id: number | string): Promise<Category> {
    const response = await categoryApi.getById(id);
    return response.data.data;
  },

  async create(payload: Pick<Category, 'categoryName'>): Promise<Category> {
    const response = await categoryApi.create(payload);
    return response.data.data;
  },

  async update(id: number | string, payload: Pick<Category, 'categoryName'>): Promise<Category> {
    const response = await categoryApi.update(id, payload);
    return response.data.data;
  },

  async remove(id: number | string) {
    const response = await categoryApi.remove(id);
    return response.data.data;
  },
};
