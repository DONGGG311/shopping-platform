import db from '../database/connection';
import { Order, OrderItem, OrderWithItems } from '../types';

export const orderModel = {
  create(order: { id: string; userId: string; total: number; address?: string; items: { id: string; product_id: string; quantity: number; price: number }[] }): string {
    const insertOrder = db.prepare(
      'INSERT INTO orders (id, user_id, total, address) VALUES (?, ?, ?, ?)'
    );
    const insertItem = db.prepare(
      'INSERT INTO order_items (id, order_id, product_id, quantity, price) VALUES (?, ?, ?, ?, ?)'
    );
    const updateStock = db.prepare(
      'UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?'
    );

    const transaction = db.transaction(() => {
      insertOrder.run(order.id, order.userId, order.total, order.address || null);

      for (const item of order.items) {
        insertItem.run(item.id, order.id, item.product_id, item.quantity, item.price);
        const result = updateStock.run(item.quantity, item.product_id, item.quantity);
        if (result.changes === 0) {
          throw new Error('库存不足');
        }
      }
    });

    transaction();
    return order.id;
  },

  findByUserId(userId: string, params: { offset: number; limit: number }): { list: Order[]; total: number } {
    const countRow = db
      .prepare('SELECT COUNT(*) as total FROM orders WHERE user_id = ?')
      .get(userId) as unknown as { total: number };

    const list = db
      .prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?')
      .all(userId, params.limit, params.offset) as unknown as Order[];

    return { list, total: countRow.total };
  },

  findById(id: string): OrderWithItems | undefined {
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(id) as unknown as Order | undefined;
    if (!order) return undefined;

    const items = db
      .prepare(
        `SELECT oi.*, p.title as product_title, p.image_url as product_image_url
         FROM order_items oi
         JOIN products p ON oi.product_id = p.id
         WHERE oi.order_id = ?`
      )
      .all(id) as unknown as (OrderItem & { product_title?: string; product_image_url?: string })[];

    return { ...order, items };
  },

  updateStatus(id: string, status: Order['status']): void {
    db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, id);
  },
};
