// 用户
export interface User {
  id: string;
  username: string;
  avatar: string | null;
  role: 'user' | 'admin';
  created_at: string;
}

// 分类
export interface Category {
  id: number;
  name: string;
  parent_id: number | null;
  children?: Category[];
}

// 商品
export interface Product {
  id: string;
  title: string;
  description: string | null;
  price: number;
  stock: number;
  image_url: string | null;
  thumbnail_url: string | null;
  category_id: number | null;
  category_name?: string;
  is_active: number;
  created_at: string;
  updated_at: string;
}

// 购物车项
export interface CartItem {
  id: string;
  user_id: string;
  product_id: string;
  quantity: number;
  product_title: string;
  product_price: number;
  product_image_url: string | null;
}

// 订单
export interface Order {
  id: string;
  user_id: string;
  total: number;
  status: 'pending' | 'paid' | 'shipped' | 'completed' | 'cancelled';
  address: string | null;
  created_at: string;
  items?: OrderItem[];
}

// 订单明细
export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  price: number;
  product_title?: string;
  product_image_url?: string;
}

// API 响应
export interface ApiResponse<T = unknown> {
  code: number;
  message: string;
  data: T;
}

// 分页结果
export interface PaginatedResult<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
}
