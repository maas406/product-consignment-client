import api from './axios';
import { ApiResponse, Notification } from '../types';

export const notificationsApi = {
  getNotifications: async () => {
    const res = await api.get<ApiResponse<Notification[]>>('/notifications');
    return res.data;
  },
  markAllAsRead: async () => {
    const res = await api.put<ApiResponse<{ message: string }>>('/notifications/read-all');
    return res.data;
  },
  markAsRead: async (id: string) => {
    const res = await api.put<ApiResponse<Notification>>(`/notifications/${id}/read`);
    return res.data;
  },
};
