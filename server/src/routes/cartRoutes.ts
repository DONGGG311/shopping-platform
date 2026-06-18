import { Router } from 'express';
import { cartController } from '../controllers/cartController';
import { requireAuth } from '../middleware/auth';

const router = Router();

// 所有购物车路由都需要登录
router.use(requireAuth);

router.get('/', cartController.getList);
router.post('/', cartController.addItem);
router.put('/:id', cartController.updateQuantity);
router.delete('/:id', cartController.removeItem);

export default router;
