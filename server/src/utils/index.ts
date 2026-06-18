import { ApiResponse } from '../types';

/**
 * 生成成功响应
 */
export function success<T>(data: T, message = 'ok'): ApiResponse<T> {
  return { code: 200, message, data };
}

/**
 * 生成错误响应
 */
export function error(message: string, code = 400): ApiResponse<null> {
  return { code, message, data: null };
}

/**
 * 提取分页参数
 */
export function getPagination(query: { page?: string; pageSize?: string }): { page: number; pageSize: number; offset: number } {
  const page = Math.max(1, parseInt(query.page || '1', 10) || 1);
  const pageSize = Math.min(100, Math.max(1, parseInt(query.pageSize || '20', 10) || 20));
  const offset = (page - 1) * pageSize;
  return { page, pageSize, offset };
}
