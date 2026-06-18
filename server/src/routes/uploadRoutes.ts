import { Router } from 'express';
import { upload } from '../middleware/upload';
import { requireAuth } from '../middleware/auth';
import { success, error } from '../utils';

const router = Router();

router.post('/', requireAuth, upload.single('file'), (req, res) => {
  if (!req.file) {
    res.status(400).json(error('请选择文件'));
    return;
  }

  const url = `/uploads/${req.file.filename}`;
  res.json(success({ url, filename: req.file.filename }, '上传成功'));
});

export default router;
