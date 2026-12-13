import api from './axios';
import { ApiResponse, User } from '../types';

export interface RegisterPayload {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  password: string;
  role: 'CONSIGNOR' | 'CONSIGNEE';
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponseData {
  user: User;
  token: string;
}

export interface UpdateProfilePayload {
  firstName?: string;
  lastName?: string;
  phone?: string;
  gender?: string;
  address?: string;
  city?: string;
  state?: string;
  bankName?: string;
  accountNumber?: string;
  accountName?: string;
}

export const authApi = {
  register: async (payload: RegisterPayload) => {
    const res = await api.post<ApiResponse<User>>('/auth/register', payload);
    return res.data;
  },
  login: async (payload: LoginPayload) => {
    const res = await api.post<ApiResponse<LoginResponseData>>('/auth/login', payload);
    return res.data;
  },
  getProfile: async () => {
    const res = await api.get<ApiResponse<User>>('/auth/me');
    return res.data;
  },
  updateProfile: async (payload: UpdateProfilePayload) => {
    const res = await api.put<ApiResponse<User>>('/auth/profile', payload);
    return res.data;
  },
  changePassword: async (payload: { currentPassword: string; newPassword: string }) => {
    const res = await api.put<ApiResponse<{ message: string }>>('/auth/change-password', payload);
    return res.data;
  },
  deleteAccount: async () => {
    const res = await api.delete<ApiResponse<{ message: string }>>('/auth/me');
    return res.data;
  },
};
