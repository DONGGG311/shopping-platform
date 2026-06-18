import { Router } from 'express';
import { productController } from '../controllers/productController';
import { upload } from '../middleware/upload';
import { requireAuth, requireAdmin } from '../middleware/auth';

const router = Router();

// 公开接口
router.get('/', productController.getList);
router.get('/categories', productController.getCategories);
router.get('/:id', productController.getById);

// 需要管理员权限的接口
router.post('/', requireAuth, requireAdmin, upload.single('image'), productController.create);
router.put('/:id', requireAuth, requireAdmin, upload.single('image'), productController.update);
router.delete('/:id', requireAuth, requireAdmin, productController.delete);

export default router;
