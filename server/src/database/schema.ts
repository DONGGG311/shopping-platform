import db from './connection';

/**
 * 初始化数据库表结构
 */
export function initializeDatabase(): void {
  db.exec(`
    -- 用户表
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      avatar TEXT,
      role TEXT DEFAULT 'user',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- 商品分类
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      parent_id INTEGER,
      FOREIGN KEY (parent_id) REFERENCES categories(id)
    );

    -- 商品表
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT,
      price REAL NOT NULL,
      stock INTEGER DEFAULT 0,
      image_url TEXT,
      thumbnail_url TEXT,
      category_id INTEGER,
      is_active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (category_id) REFERENCES categories(id)
    );

    -- 购物车
    CREATE TABLE IF NOT EXISTS cart_items (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      quantity INTEGER DEFAULT 1,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (product_id) REFERENCES products(id)
    );

    -- 订单表
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      total REAL NOT NULL,
      status TEXT DEFAULT 'pending',
      address TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    -- 订单明细
    CREATE TABLE IF NOT EXISTS order_items (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      price REAL NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id),
      FOREIGN KEY (product_id) REFERENCES products(id)
    );

    -- 触发器：更新商品时自动更新 updated_at
    CREATE TRIGGER IF NOT EXISTS trg_products_updated_at
      AFTER UPDATE ON products
    BEGIN
      UPDATE products SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
    END;
  `);

  console.log('[DB] 数据库表初始化完成');
}

/**
 * 插入种子数据（开发用）
 */
export function seedDatabase(): void {
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get() as unknown as { count: number };
  if (userCount.count > 0) {
    console.log('[DB] 数据库已有数据，跳过种子数据插入');
    return;
  }

  const { v4: uuidv4 } = require('uuid');
  const bcrypt = require('bcryptjs');

  // 创建测试用户
  const adminId = uuidv4();
  const userId = uuidv4();
  const hashedPassword = bcrypt.hashSync('123456', 10);

  const insertUser = db.prepare(
    'INSERT INTO users (id, username, password, role) VALUES (?, ?, ?, ?)'
  );
  insertUser.run(adminId, 'admin', hashedPassword, 'admin');
  insertUser.run(userId, 'user', hashedPassword, 'user');

  // 创建分类
  const insertCategory = db.prepare(
    'INSERT INTO categories (id, name, parent_id) VALUES (?, ?, ?)'
  );
  insertCategory.run(1, '电子产品', null);
  insertCategory.run(2, '服装', null);
  insertCategory.run(3, '食品', null);
  insertCategory.run(4, '手机', 1);
  insertCategory.run(5, '电脑', 1);

  // 创建示例商品
  const insertProduct = db.prepare(
    'INSERT INTO products (id, title, description, price, stock, image_url, category_id) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );

  const products = [
    { title: 'iPhone 15', description: 'Apple 最新款智能手机，A16 芯片，4800 万像素', price: 7999, stock: 100, category_id: 4 },
    { title: 'MacBook Pro', description: 'Apple M3 芯片笔记本电脑，14 英寸 Liquid Retina XDR 显示屏', price: 14999, stock: 50, category_id: 5 },
    { title: 'AirPods Pro', description: 'Apple 降噪耳机，自适应音频，USB-C 充电', price: 1899, stock: 200, category_id: 1 },
    { title: '纯棉T恤', description: '舒适纯棉短袖T恤，多色可选，透气吸汗', price: 99, stock: 500, category_id: 2 },
    { title: '有机坚果', description: '健康零食混合坚果，含腰果、杏仁、核桃，无添加剂', price: 59, stock: 300, category_id: 3 },
  ];

  for (const product of products) {
    insertProduct.run(uuidv4(), product.title, product.description, product.price, product.stock, null, product.category_id);
  }

  console.log('[DB] 种子数据插入完成');
}
