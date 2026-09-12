import api from './axios';
import { ApiResponse, User, Role, UserStatus } from '../types';

export interface UserQueryParams {
  role?: Role;
  status?: UserStatus;
  search?: string;
  page?: number;
  limit?: number;
}

export const usersApi = {
  getUsers: async (params?: UserQueryParams) => {
    const res = await api.get<ApiResponse<User[]>>('/users', { params });
    return res.data;
  },
  getUserById: async (id: string) => {
    const res = await api.get<ApiResponse<User>>(`/users/${id}`);
    return res.data;
  },
  updateUserStatus: async (id: string, status: UserStatus) => {
    const res = await api.put<ApiResponse<User>>(`/users/${id}/status`, { status });
    return res.data;
  },
  updateUserRole: async (id: string, role: Role) => {
    const res = await api.put<ApiResponse<User>>(`/users/${id}/role`, { role });
    return res.data;
  },
  deleteUser: async (id: string) => {
    const res = await api.delete<ApiResponse<{ message: string }>>(`/users/${id}`);
    return res.data;
  },
};
