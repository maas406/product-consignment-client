import api from './axios';
import { ApiResponse, ActivityLog } from '../types';

export interface ActivityLogQueryParams {
  userId?: string;
  action?: string;
  page?: number;
  limit?: number;
}

export const activityLogsApi = {
  getActivityLogs: async (params?: ActivityLogQueryParams) => {
    const res = await api.get<ApiResponse<ActivityLog[]>>('/activity-logs', { params });
    return res.data;
  },
};
