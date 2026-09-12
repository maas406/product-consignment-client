import api from './axios';
import { ApiResponse } from '../types';

export interface DashboardReportData {
  totalUsers?: number;
  totalProducts?: number;
  totalConsignments?: number;
  totalSalesAmount?: number;
  recentSales?: any[];
  recentConsignments?: any[];
  chartData?: any;
}

export interface ReportQueryParams {
  period?: 'daily' | 'monthly' | 'yearly';
  startDate?: string;
  endDate?: string;
}

export const reportsApi = {
  getDashboard: async () => {
    const res = await api.get<ApiResponse<DashboardReportData>>('/reports/dashboard');
    return res.data;
  },
  getSalesReport: async (params?: ReportQueryParams) => {
    const res = await api.get<ApiResponse<any>>('/reports/sales', { params });
    return res.data;
  },
};
