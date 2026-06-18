import { Request, Response } from 'express';
import { orderService } from '../services/orderService';
import { success, error, getPagination } from '../utils';

export const orderController = {
  create(req: Request, res: Response): void {
    try {
      const { address } = req.body;
      const orderId = orderService.create(req.user!.id, address);
      res.json(success({ order_id: orderId }, '下单成功'));
    } catch (err: any) {
      res.status(400).json(error(err.message));
    }
  },

  getList(req: Request, res: Response): void {
    const { page, pageSize } = getPagination(req.query as { page?: string; pageSize?: string });
    const result = orderService.getList(req.user!.id, page, pageSize);
    res.json(success(result));
  },

  getById(req: Request, res: Response): void {
    const order = orderService.getById(req.params.id);

    if (!order) {
      res.status(404).json(error('订单不存在', 404));
      return;
    }

    // 只能查看自己的订单
    if (order.user_id !== req.user!.id && req.user!.role !== 'admin') {
      res.status(403).json(error('无权限查看此订单', 403));
      return;
    }

    res.json(success(order));
  },
};
