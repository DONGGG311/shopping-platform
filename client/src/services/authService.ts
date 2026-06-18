import { get, post } from './api';
import type { User } from '../types';

export const authService = {
  async register(username: string, password: string) {
    return post<{ user: User; token: string }>('/auth/register', { username, password });
  },

  async login(username: string, password: string) {
    return post<{ user: User; token: string }>('/auth/login', { username, password });
  },

  async getMe() {
    return get<User>('/auth/me');
  },
};
