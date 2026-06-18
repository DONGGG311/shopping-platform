import { Request, Response } from 'express';
import { authService } from '../services/authService';
import { success, error } from '../utils';

export const authController = {
  async register(req: Request, res: Response): Promise<void> {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        res.status(400).json(error('用户名和密码不能为空'));
        return;
      }

      if (username.length < 2 || username.length > 20) {
        res.status(400).json(error('用户名长度应为 2-20 个字符'));
        return;
      }

      if (password.length < 6) {
        res.status(400).json(error('密码长度不能少于 6 位'));
        return;
      }

      const result = await authService.register(username, password);
      res.json(success(result, '注册成功'));
    } catch (err: any) {
      res.status(400).json(error(err.message));
    }
  },

  async login(req: Request, res: Response): Promise<void> {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        res.status(400).json(error('用户名和密码不能为空'));
        return;
      }

      const result = await authService.login(username, password);
      res.json(success(result, '登录成功'));
    } catch (err: any) {
      res.status(400).json(error(err.message));
    }
  },

  getMe(req: Request, res: Response): void {
    res.json(success(req.user!, 'ok'));
  },
};
