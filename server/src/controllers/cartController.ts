import { Request, Response } from 'express';
import { cartService } from '../services/cartService';
import { success, error } from '../utils';

export const cartController = {
  getList(req: Request, res: Response): void {
    const items = cartService.getList(req.user!.id);
    res.json(success(items));
  },

  addItem(req: Request, res: Response): void {
    const { product_id, quantity = 1 } = req.body;

    if (!product_id) {
      res.status(400).json(error('商品 ID 不能为空'));
      return;
    }

    cartService.addItem(req.user!.id, product_id, quantity);
    res.json(success(null, '已加入购物车'));
  },

  updateQuantity(req: Request, res: Response): void {
    const { quantity } = req.body;

    if (quantity === undefined || quantity < 0) {
      res.status(400).json(error('数量不合法'));
      return;
    }

    cartService.updateQuantity(req.params.id, quantity);
    res.json(success(null, '已更新'));
  },

  removeItem(req: Request, res: Response): void {
    cartService.removeItem(req.params.id);
    res.json(success(null, '已移除'));
  },
};
