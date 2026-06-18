import db from '../database/connection';
import { CartItem } from '../types';

export const cartModel = {
  findByUserId(userId: string): (CartItem & { product_title: string; product_price: number; product_image_url: string | null })[] {
    return db
      .prepare(
        `SELECT ci.*, p.title as product_title, p.price as product_price, p.image_url as product_image_url
         FROM cart_items ci
         JOIN products p ON ci.product_id = p.id
         WHERE ci.user_id = ?
         ORDER BY ci.rowid DESC`
      )
      .all(userId) as unknown as (CartItem & { product_title: string; product_price: number; product_image_url: string | null })[];
  },

  findOne(userId: string, productId: string): CartItem | undefined {
    return db
      .prepare('SELECT * FROM cart_items WHERE user_id = ? AND product_id = ?')
      .get(userId, productId) as unknown as CartItem | undefined;
  },

  add(cartItem: Omit<CartItem, 'product_title' | 'product_price' | 'product_image_url'>): void {
    const existing = this.findOne(cartItem.user_id, cartItem.product_id);

    if (existing) {
      db.prepare('UPDATE cart_items SET quantity = quantity + ? WHERE id = ?').run(
        cartItem.quantity,
        existing.id
      );
    } else {
      db.prepare(
        'INSERT INTO cart_items (id, user_id, product_id, quantity) VALUES (?, ?, ?, ?)'
      ).run(cartItem.id, cartItem.user_id, cartItem.product_id, cartItem.quantity);
    }
  },

  updateQuantity(id: string, quantity: number): void {
    if (quantity <= 0) {
      db.prepare('DELETE FROM cart_items WHERE id = ?').run(id);
    } else {
      db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?').run(quantity, id);
    }
  },

  remove(id: string): void {
    db.prepare('DELETE FROM cart_items WHERE id = ?').run(id);
  },

  clearByUserId(userId: string): void {
    db.prepare('DELETE FROM cart_items WHERE user_id = ?').run(userId);
  },
};
