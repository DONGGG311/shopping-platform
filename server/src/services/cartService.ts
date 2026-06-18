import { v4 as uuidv4 } from 'uuid';
import { cartModel } from '../models/cartModel';

export const cartService = {
  getList(userId: string) {
    return cartModel.findByUserId(userId);
  },

  addItem(userId: string, productId: string, quantity: number) {
    return cartModel.add({
      id: uuidv4(),
      user_id: userId,
      product_id: productId,
      quantity,
    });
  },

  updateQuantity(id: string, quantity: number) {
    return cartModel.updateQuantity(id, quantity);
  },

  removeItem(id: string) {
    return cartModel.remove(id);
  },

  clearCart(userId: string) {
    return cartModel.clearByUserId(userId);
  },
};
