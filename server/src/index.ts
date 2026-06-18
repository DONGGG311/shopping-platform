import express from 'express';
import cors from 'cors';
import path from 'path';
import db from './database/connection';
import routes from './routes';
import { errorHandler } from './middleware/errorHandler';
import { initializeDatabase, seedDatabase } from './database/schema';

const PORT = process.env.PORT || 3001;

async function start() {
  // 初始化数据库（sql.js 异步加载 WASM）
  await db.initialize();
  initializeDatabase();
  seedDatabase();

  const app = express();

  // 中间件
  app.use(cors({
    origin: ['http://localhost:5173', 'http://localhost:3000'],
    credentials: true,
  }));
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // 静态文件 - 图片上传目录
  app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

  // API 路由
  app.use('/api', routes);

  // 健康检查
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // 统一错误处理
  app.use(errorHandler);

  app.listen(PORT, () => {
    console.log(`[Server] 购物平台后端服务已启动: http://localhost:${PORT}`);
    console.log(`[Server] API 地址: http://localhost:${PORT}/api`);
  });
}

start().catch((err) => {
  console.error('[Server] 启动失败:', err);
  process.exit(1);
});

export default start;
