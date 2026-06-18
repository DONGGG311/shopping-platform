import { Router } from 'express';
import { orderController } from '../controllers/orderController';
import { requireAuth } from '../middleware/auth';

const router = Router();

// 所有订单路由都需要登录
router.use(requireAuth);

router.post('/', orderController.create);
router.get('/', orderController.getList);
router.get('/:id', orderController.getById);

export default router;
