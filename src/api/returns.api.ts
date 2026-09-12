import api from './axios';
import { ApiResponse, Return, ReturnStatus } from '../types';

export interface CreateReturnPayload {
  consignmentId?: string;
  productId: string;
  quantity: number;
  reason: string;
}

export interface ReturnQueryParams {
  status?: ReturnStatus;
  page?: number;
  limit?: number;
}

export const returnsApi = {
  getReturns: async (params?: ReturnQueryParams) => {
    const res = await api.get<ApiResponse<Return[]>>('/returns', { params });
    return res.data;
  },
  createReturn: async (payload: CreateReturnPayload) => {
    const res = await api.post<ApiResponse<Return>>('/returns', payload);
    return res.data;
  },
  updateReturnStatus: async (id: string, status: ReturnStatus) => {
    const res = await api.put<ApiResponse<Return>>(`/returns/${id}/status`, { status });
    return res.data;
  },
};
