import api from './axios';
import { ApiResponse, Consignment, ConsignmentStatus } from '../types';

export interface ConsignmentItemInput {
  productId: string;
  quantity: number;
  unitPrice?: number;
}

export interface CreateConsignmentPayload {
  consigneeId: string;
  notes?: string;
  items: ConsignmentItemInput[];
}

export interface RequestConsignmentPayload {
  consignorId: string;
  notes?: string;
  items: {
    productId: string;
    quantity: number;
  }[];
}

export interface ConsignmentQueryParams {
  status?: ConsignmentStatus;
  consignorId?: string;
  consigneeId?: string;
  page?: number;
  limit?: number;
}

export const consignmentsApi = {
  getConsignments: async (params?: ConsignmentQueryParams) => {
    const res = await api.get<ApiResponse<Consignment[]>>('/consignments', { params });
    return res.data;
  },
  getConsignmentById: async (id: string) => {
    const res = await api.get<ApiResponse<Consignment>>(`/consignments/${id}`);
    return res.data;
  },
  createConsignment: async (payload: CreateConsignmentPayload) => {
    const res = await api.post<ApiResponse<Consignment>>('/consignments', payload);
    return res.data;
  },
  requestConsignment: async (payload: RequestConsignmentPayload) => {
    const res = await api.post<ApiResponse<Consignment>>('/consignments/request', payload);
    return res.data;
  },
  updateStatus: async (id: string, status: ConsignmentStatus, notes?: string) => {
    const res = await api.put<ApiResponse<Consignment>>(`/consignments/${id}/status`, { status, notes });
    return res.data;
  },
};
