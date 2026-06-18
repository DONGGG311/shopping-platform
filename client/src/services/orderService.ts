import { get, post } from './api';
import type { Order, PaginatedResult } from '../types';

export const orderService = {
  async create(address?: string) {
    return post<{ order_id: string }>('/orders', { address });
  },

  async getList(params?: { page?: number; pageSize?: number }) {
    return get<PaginatedResult<Order>>('/orders', params as Record<string, unknown>);
  },

  async getById(id: string) {
    return get<Order>(`/orders/${id}`);
  },
};
