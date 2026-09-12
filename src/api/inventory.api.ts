import api from './axios';
import { ApiResponse, StockMovement, StockMovementType } from '../types';

export interface InventoryOverviewData {
  totalProducts: number;
  availableProducts: number;
  outOfStockProducts: number;
  totalQuantityInStock: number;
}

export interface AdjustStockPayload {
  quantity: number;
  type: StockMovementType;
  notes?: string;
}

export interface StockMovementQueryParams {
  productId?: string;
  type?: StockMovementType;
  page?: number;
  limit?: number;
}

export const inventoryApi = {
  getOverview: async () => {
    const res = await api.get<ApiResponse<InventoryOverviewData>>('/inventory/overview');
    return res.data;
  },
  getStockMovements: async (params?: StockMovementQueryParams) => {
    const res = await api.get<ApiResponse<StockMovement[]>>('/inventory/movements', { params });
    return res.data;
  },
  adjustStock: async (productId: string, payload: AdjustStockPayload) => {
    const res = await api.post<ApiResponse<StockMovement>>(`/inventory/${productId}/adjust`, payload);
    return res.data;
  },
};
