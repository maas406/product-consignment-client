import api from './axios';
import { ApiResponse, Consignment, Payment } from '../types';

export interface DashboardReportData {
  role: 'CONSIGNOR' | 'CONSIGNEE';
  metrics: Record<string, number>;
  recentConsignments?: any[];
}

export interface ConsignmentReportSummary {
  totalConsignments: number;
  totalAmount: number;
  totalQuantity: number;
  byStatus: Record<string, { count: number; amount: number }>;
}

export interface ConsignmentReportData {
  summary: ConsignmentReportSummary;
  consignments: Consignment[];
}

export interface PaymentsReportData {
  summary: { totalPayments: number; totalAmount: number };
  payments: Payment[];
}

export interface ReportQueryParams {
  status?: string;
  startDate?: string;
  endDate?: string;
}

export const reportsApi = {
  getDashboard: async () => {
    const res = await api.get<ApiResponse<DashboardReportData>>('/reports/dashboard');
    return res.data;
  },
  getConsignmentReport: async (params?: ReportQueryParams) => {
    const res = await api.get<ApiResponse<ConsignmentReportData>>('/reports/consignments', { params });
    return res.data;
  },
  getPaymentsReport: async (params?: ReportQueryParams) => {
    const res = await api.get<ApiResponse<PaymentsReportData>>('/reports/payments', { params });
    return res.data;
  },
};