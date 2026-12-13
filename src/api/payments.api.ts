import api from './axios';
import { ApiResponse, Payment, PaymentCategory, PaymentSummary } from '../types';

export interface CreatePaymentPayload {
  payerId: string;
  amount: number;
  category?: PaymentCategory;
  consignmentId?: string;
  notes?: string;
}

export interface PaymentQueryParams {
  userId?: string;
  page?: number;
  limit?: number;
}

export const paymentsApi = {
  getPayments: async (params?: PaymentQueryParams) => {
    const res = await api.get<ApiResponse<Payment[]>>('/payments', { params });
    return res.data;
  },
  getSummary: async () => {
    const res = await api.get<ApiResponse<PaymentSummary>>('/payments/summary');
    return res.data;
  },
  createPayment: async (payload: CreatePaymentPayload) => {
    const res = await api.post<ApiResponse<Payment>>('/payments', payload);
    return res.data;
  },
};