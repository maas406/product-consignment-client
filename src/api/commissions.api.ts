import api from './axios';
import { ApiResponse, Commission } from '../types';

export interface CommissionQueryParams {
  isSettled?: boolean;
  page?: number;
  limit?: number;
}

export interface CommissionSummaryData {
  totalSalesAmount: number;
  totalConsignorShare: number;
  totalConsigneeShare: number;
  totalAdminShare: number;
  unsettledAmount: number;
  settledAmount: number;
}

export const commissionsApi = {
  getCommissions: async (params?: CommissionQueryParams) => {
    const res = await api.get<ApiResponse<Commission[]>>('/commissions', { params });
    return res.data;
  },
  getSummary: async () => {
    const res = await api.get<ApiResponse<CommissionSummaryData>>('/commissions/summary');
    return res.data;
  },
};
