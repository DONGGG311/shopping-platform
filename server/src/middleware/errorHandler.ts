import { Request, Response, NextFunction } from 'express';
import { error } from '../utils';

/**
 * 统一错误处理中间件
 */
export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  console.error('[Error]', err.message);
  console.error(err.stack);

  res.status(500).json(error('服务器内部错误', 500));
}
