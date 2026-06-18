# 购物平台

前后端分离的购物平台项目。

## 技术栈

- **前端**：React 18 + TypeScript + Vite + Tailwind CSS
- **后端**：Node.js + Express + TypeScript
- **数据库**：SQLite (better-sqlite3)
- **图片存储**：本地文件系统

## 快速开始

```bash
# 安装所有依赖
npm run install:all

# 同时启动前后端开发服务器
npm run dev

# 或分别启动
npm run dev:server   # 后端 http://localhost:3001
npm run dev:client   # 前端 http://localhost:5173
```

## 项目结构

```
shopping-platform/
├── client/          # React 前端
├── server/          # Express 后端
├── package.json     # 根配置
└── README.md
```

## API 文档

后端服务运行在 `http://localhost:3001`，API 前缀为 `/api`。

详见各模块路由文件。
