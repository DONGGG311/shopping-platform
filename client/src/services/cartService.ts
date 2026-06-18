import { get, post, put, del } from './api';
import type { CartItem } from '../types';

export const cartService = {
  async getList() {
    return get<CartItem[]>('/cart');
  },

  async addItem(product_id: string, quantity = 1) {
    return post('/cart', { product_id, quantity });
  },

  async updateQuantity(id: string, quantity: number) {
    return put(`/cart/${id}`, { quantity });
  },

  async removeItem(id: string) {
    return del(`/cart/${id}`);
  },
};
