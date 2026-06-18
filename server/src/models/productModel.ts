import db from '../database/connection';
import { Product, CreateProductInput, UpdateProductInput } from '../types';
import { v4 as uuidv4 } from 'uuid';

export const productModel = {
  /**
   * 创建商品
   */
  create(input: CreateProductInput & { image_url?: string | null; thumbnail_url?: string | null }): Product {
    const id = uuidv4();

    db.prepare(
      `INSERT INTO products (id, title, description, price, stock, image_url, thumbnail_url, category_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      input.title,
      input.description || null,
      input.price,
      input.stock ?? 0,
      input.image_url || null,
      input.thumbnail_url || null,
      input.category_id || null
    );

    return this.findById(id)!;
  },

  /**
   * 分页查询商品列表（支持分类筛选、关键词搜索）
   */
  findAll(params: {
    category_id?: number;
    keyword?: string;
    offset: number;
    limit: number;
  }): { list: Product[]; total: number } {
    let where = 'WHERE p.is_active = 1';
    const conditions: unknown[] = [];

    if (params.category_id) {
      where += ' AND (p.category_id = ? OR p.category_id IN (SELECT id FROM categories WHERE parent_id = ?))';
      conditions.push(params.category_id, params.category_id);
    }

    if (params.keyword) {
      where += ' AND (p.title LIKE ? OR p.description LIKE ?)';
      conditions.push(`%${params.keyword}%`, `%${params.keyword}%`);
    }

    const countRow = db
      .prepare(`SELECT COUNT(*) as total FROM products p ${where}`)
      .get(...conditions) as unknown as { total: number };

    const list = db
      .prepare(
        `SELECT p.*, c.name as category_name
         FROM products p
         LEFT JOIN categories c ON p.category_id = c.id
         ${where}
         ORDER BY p.created_at DESC
         LIMIT ? OFFSET ?`
      )
      .all(...conditions, params.limit, params.offset) as unknown as Product[];

    return { list, total: countRow.total };
  },

  /**
   * 根据 ID 查询商品详情
   */
  findById(id: string): (Product & { category_name?: string }) | undefined {
    return db
      .prepare(
        `SELECT p.*, c.name as category_name
         FROM products p
         LEFT JOIN categories c ON p.category_id = c.id
         WHERE p.id = ?`
      )
      .get(id) as unknown as (Product & { category_name?: string }) | undefined;
  },

  /**
   * 更新商品信息
   */
  update(id: string, data: UpdateProductInput & { image_url?: string | null; thumbnail_url?: string | null }): Product | undefined {
    const existing = this.findById(id);
    if (!existing) return undefined;

    const fields: string[] = [];
    const values: unknown[] = [];

    for (const [key, value] of Object.entries(data)) {
      if (value !== undefined) {
        fields.push(`${key} = ?`);
        values.push(value);
      }
    }

    if (fields.length > 0) {
      values.push(id);
      db.prepare(`UPDATE products SET ${fields.join(', ')} WHERE id = ?`).run(...values);
    }

    return this.findById(id);
  },

  /**
   * 删除商品（硬删除）
   */
  delete(id: string): Product | undefined {
    const existing = this.findById(id);
    if (!existing) return undefined;

    db.prepare('DELETE FROM products WHERE id = ?').run(id);
    return existing;
  },

  // ===== 分类相关 =====

  getCategories() {
    return db.prepare('SELECT * FROM categories ORDER BY id').all();
  },

  getCategoriesTree() {
    const all = db.prepare('SELECT * FROM categories ORDER BY parent_id, id').all() as unknown as {
      id: number;
      name: string;
      parent_id: number | null;
    }[];

    interface TreeNode {
      id: number;
      name: string;
      children: TreeNode[];
    }

    const map = new Map<number, TreeNode>();
    const roots: TreeNode[] = [];

    for (const cat of all) {
      map.set(cat.id, { id: cat.id, name: cat.name, children: [] });
    }

    for (const cat of all) {
      const node = map.get(cat.id)!;
      if (cat.parent_id) {
        map.get(cat.parent_id)?.children.push(node);
      } else {
        roots.push(node);
      }
    }

    return roots;
  },
};
