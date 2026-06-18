import { get } from './api';
import type { Product, Category, PaginatedResult } from '../types';

export const productService = {
  async getList(params?: { page?: number; pageSize?: number; category_id?: number; keyword?: string }) {
    return get<PaginatedResult<Product>>('/products', params as Record<string, unknown>);
  },

  async getById(id: string) {
    return get<Product>(`/products/${id}`);
  },

  async getCategories() {
    return get<Category[]>('/products/categories');
  },

  /**
   * 创建商品（支持 FormData 图片上传）
   * @param onProgress 上传进度回调 (0-100)
   */
  create(
    data: { title: string; description?: string; price: number; stock?: number; category_id?: number },
    imageFile?: File | null,
    onProgress?: (percent: number) => void
  ): Promise<Product> {
    return uploadProduct('/products', 'POST', data, imageFile, onProgress);
  },

  /**
   * 更新商品（支持 FormData 图片上传）
   */
  update(
    id: string,
    data: { title?: string; description?: string; price?: number; stock?: number; category_id?: number; is_active?: number },
    imageFile?: File | null,
    onProgress?: (percent: number) => void
  ): Promise<Product> {
    return uploadProduct(`/products/${id}`, 'PUT', data, imageFile, onProgress);
  },

  /**
   * 删除商品
   */
  async delete(id: string): Promise<void> {
    const token = localStorage.getItem('token');
    const res = await fetch(`/api/products/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (data.code !== 200) {
      throw new Error(data.message || '删除失败');
    }
  },
};

/**
 * 使用 FormData 上传商品数据（含图片）
 */
function uploadProduct(
  url: string,
  method: 'POST' | 'PUT',
  data: Record<string, unknown>,
  imageFile?: File | null,
  onProgress?: (percent: number) => void
): Promise<Product> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const formData = new FormData();

    // 添加文本字段
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        formData.append(key, String(value));
      }
    });

    // 添加图片文件
    if (imageFile) {
      formData.append('image', imageFile);
    }

    // 进度事件
    if (onProgress) {
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const percent = Math.round((e.loaded / e.total) * 100);
          onProgress(percent);
        }
      });
    }

    xhr.addEventListener('load', () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const res = JSON.parse(xhr.responseText);
          if (res.code === 200 || res.code === 201) {
            resolve(res.data);
          } else {
            reject(new Error(res.message || '请求失败'));
          }
        } catch {
          reject(new Error('解析响应失败'));
        }
      } else if (xhr.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
        reject(new Error('未登录'));
      } else {
        try {
          const res = JSON.parse(xhr.responseText);
          reject(new Error(res.message || '请求失败'));
        } catch {
          reject(new Error(`请求失败 (${xhr.status})`));
        }
      }
    });

    xhr.addEventListener('error', () => reject(new Error('网络错误')));
    xhr.addEventListener('abort', () => reject(new Error('请求已取消')));

    // 附加 token
    const token = localStorage.getItem('token');
    xhr.open(method, `/api${url}`);
    if (token) {
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    }

    xhr.send(formData);
  });
}
