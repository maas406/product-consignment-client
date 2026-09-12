import api from './axios';
import { ApiResponse, Product, ProductStatus } from '../types';

export interface ProductQueryParams {
  categoryId?: string;
  consignorId?: string;
  status?: ProductStatus;
  search?: string;
  page?: number;
  limit?: number;
}

export const productsApi = {
  getProducts: async (params?: ProductQueryParams) => {
    const res = await api.get<ApiResponse<Product[]>>('/products', { params });
    return res.data;
  },
  getProductById: async (id: string) => {
    const res = await api.get<ApiResponse<Product>>(`/products/${id}`);
    return res.data;
  },
  createProduct: async (formData: FormData) => {
    const res = await api.post<ApiResponse<Product>>('/products', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data;
  },
  updateProduct: async (id: string, payload: Partial<Product>) => {
    const res = await api.put<ApiResponse<Product>>(`/products/${id}`, payload);
    return res.data;
  },
  deleteProduct: async (id: string) => {
    const res = await api.delete<ApiResponse<{ message: string }>>(`/products/${id}`);
    return res.data;
  },
  uploadImage: async (id: string, formData: FormData) => {
    const res = await api.post<ApiResponse<any>>(`/products/${id}/images`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data;
  },
};
