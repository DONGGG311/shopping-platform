// 用户
export interface User {
  id: string;
  username: string;
  password: string;
  avatar: string | null;
  role: 'user' | 'admin';
  created_at: string;
}

// 公开的用户信息（不含密码）
export type PublicUser = Omit<User, 'password'>;

// 商品分类
export interface Category {
  id: number;
  name: string;
  parent_id: number | null;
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

// 创建商品的请求体
export interface CreateProductInput {
  title: string;
  description?: string;
  price: number;
  stock?: number;
  category_id?: number;
}

// 更新商品的请求体
export interface UpdateProductInput {
  title?: string;
  description?: string;
  price?: number;
  stock?: number;
  category_id?: number;
  is_active?: number;
}

// 购物车项
export interface CartItem {
  id: string;
  user_id: string;
  product_id: string;
  quantity: number;
  // 关联查询时附加
  product_title?: string;
  product_price?: number;
  product_image_url?: string;
}

// 订单
export interface Order {
  id: string;
  user_id: string;
  total: number;
  status: 'pending' | 'paid' | 'shipped' | 'completed' | 'cancelled';
  address: string | null;
  created_at: string;
}

// 订单明细
export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  price: number;
}

// 订单（含明细）
export interface OrderWithItems extends Order {
  items: (OrderItem & { product_title?: string; product_image_url?: string })[];
}

// API 响应格式
export interface ApiResponse<T = unknown> {
  code: number;
  message: string;
  data: T | null;
}

// 分页参数
export interface PaginationParams {
  page?: number;
  pageSize?: number;
}

// 分页结果
export interface PaginatedResult<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
}
