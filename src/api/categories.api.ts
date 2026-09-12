import api from './axios';
import { ApiResponse, Category } from '../types';

export interface CategoryPayload {
  name: string;
  description?: string;
}

export const categoriesApi = {
  getCategories: async () => {
    const res = await api.get<ApiResponse<Category[]>>('/categories');
    return res.data;
  },
  getCategoryById: async (id: string) => {
    const res = await api.get<ApiResponse<Category>>(`/categories/${id}`);
    return res.data;
  },
  createCategory: async (payload: CategoryPayload) => {
    const res = await api.post<ApiResponse<Category>>('/categories', payload);
    return res.data;
  },
  updateCategory: async (id: string, payload: CategoryPayload) => {
    const res = await api.put<ApiResponse<Category>>(`/categories/${id}`, payload);
    return res.data;
  },
  deleteCategory: async (id: string) => {
    const res = await api.delete<ApiResponse<{ message: string }>>(`/categories/${id}`);
    return res.data;
  },
};
