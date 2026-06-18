import { v4 as uuidv4 } from 'uuid';
import { orderModel } from '../models/orderModel';
import { cartModel } from '../models/cartModel';

export const orderService = {
  create(
    userId: string,
    address?: string
  ): string {
    const cartItems = cartModel.findByUserId(userId);

    if (cartItems.length === 0) {
      throw new Error('购物车为空');
    }

    const total = cartItems.reduce((sum, item) => sum + item.product_price * item.quantity, 0);

    const orderId = uuidv4();

    const items = cartItems.map((item) => ({
      id: uuidv4(),
      product_id: item.product_id,
      quantity: item.quantity,
      price: item.product_price,
    }));

    orderModel.create({
      id: orderId,
      userId,
      total: Math.round(total * 100) / 100,
      address,
      items,
    });

    // 清空购物车
    cartModel.clearByUserId(userId);

    return orderId;
  },

  getList(userId: string, page: number, pageSize: number) {
    const offset = (page - 1) * pageSize;
    const result = orderModel.findByUserId(userId, { offset, limit: pageSize });

    return {
      list: result.list,
      total: result.total,
      page,
      pageSize,
    };
  },

  getById(id: string) {
    return orderModel.findById(id);
  },

  updateStatus(id: string, status: 'paid' | 'shipped' | 'completed' | 'cancelled') {
    return orderModel.updateStatus(id, status);
  },
};
