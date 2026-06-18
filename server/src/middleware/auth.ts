import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { error } from '../utils';
import { PublicUser } from '../types';

const JWT_SECRET = process.env.JWT_SECRET || 'shopping-platform-dev-secret-key-2024';

// 扩展 Express Request 类型
declare global {
  namespace Express {
    interface Request {
      user?: PublicUser;
    }
  }
}

/**
 * JWT 鉴权中间件 - 必需登录
 */
export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json(error('未登录，请先登录', 401));
    return;
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as PublicUser;
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json(error('登录已过期，请重新登录', 401));
  }
}

/**
 * JWT 鉴权中间件 - 可选登录（不强制，但如果有 token 则解析）
 */
export function optionalAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as PublicUser;
      req.user = decoded;
    } catch {
      // token 无效，忽略
    }
  }

  next();
}

/**
 * 管理员鉴权中间件
 */
export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  requireAuth(req, res, () => {
    if (req.user?.role !== 'admin') {
      res.status(403).json(error('无权限访问', 403));
      return;
    }
    next();
  });
}

export { JWT_SECRET };
