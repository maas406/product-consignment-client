import api from './axios';
import { ApiResponse, Sale, PaymentMethod } from '../types';

export interface SaleItemInput {
  productId: string;
  quantity: number;
  unitPrice: number;
}

export interface CreateSalePayload {
  items: SaleItemInput[];
  paymentMethod?: PaymentMethod;
  customerName?: string;
  customerPhone?: string;
  notes?: string;
}

export interface SaleQueryParams {
  startDate?: string;
  endDate?: string;
  consigneeId?: string;
  page?: number;
  limit?: number;
}

export const salesApi = {
  getSales: async (params?: SaleQueryParams) => {
    const res = await api.get<ApiResponse<Sale[]>>('/sales', { params });
    return res.data;
  },
  getSaleById: async (id: string) => {
    const res = await api.get<ApiResponse<Sale>>(`/sales/${id}`);
    return res.data;
  },
  recordSale: async (payload: CreateSalePayload) => {
    const res = await api.post<ApiResponse<Sale>>('/sales', payload);
    return res.data;
  },
};
