import { Request, Response } from 'express';
import { productService } from '../services/productService';
import { generateThumbnail } from '../middleware/upload';
import { success, error, getPagination } from '../utils';

export const productController = {
  /**
   * POST /api/products - 创建商品（支持图片上传）
   */
  async create(req: Request, res: Response): Promise<void> {
    try {
      const { title, description, price, stock, category_id } = req.body;

      // 参数校验
      if (!title) {
        res.status(400).json(error('商品标题不能为空'));
        return;
      }

      const priceNum = parseFloat(price);
      if (isNaN(priceNum) || priceNum < 0) {
        res.status(400).json(error('价格不合法'));
        return;
      }

      // 处理图片缩略图
      let thumbnailFile: string | undefined;
      if (req.file) {
        const thumb = await generateThumbnail(req.file.path);
        thumbnailFile = thumb || undefined;
      }

      const product = productService.create(
        {
          title: title.trim(),
          description: description?.trim() || undefined,
          price: priceNum,
          stock: stock ? parseInt(stock, 10) : 0,
          category_id: category_id ? parseInt(category_id, 10) : undefined,
        },
        req.file,
        thumbnailFile
      );

      res.status(201).json(success(product, '商品创建成功'));
    } catch (err: any) {
      res.status(400).json(error(err.message));
    }
  },

  /**
   * GET /api/products - 获取商品列表
   */
  getList(req: Request, res: Response): void {
    const { page, pageSize } = getPagination(req.query as { page?: string; pageSize?: string });
    const category_id = req.query.category_id
      ? parseInt(req.query.category_id as string, 10)
      : undefined;
    const keyword = (req.query.keyword as string) || undefined;

    const result = productService.getList({ page, pageSize, category_id, keyword });
    res.json(success(result));
  },

  /**
   * GET /api/products/:id - 获取商品详情
   */
  getById(req: Request, res: Response): void {
    const product = productService.getById(req.params.id);

    if (!product) {
      res.status(404).json(error('商品不存在', 404));
      return;
    }

    res.json(success(product));
  },

  /**
   * PUT /api/products/:id - 更新商品信息
   */
  async update(req: Request, res: Response): Promise<void> {
    try {
      const { title, description, price, stock, category_id, is_active } = req.body;

      const updateData: any = {};

      if (title !== undefined) updateData.title = title.trim();
      if (description !== undefined) updateData.description = description.trim();
      if (price !== undefined) {
        const priceNum = parseFloat(price);
        if (isNaN(priceNum) || priceNum < 0) {
          res.status(400).json(error('价格不合法'));
          return;
        }
        updateData.price = priceNum;
      }
      if (stock !== undefined) updateData.stock = parseInt(stock, 10);
      if (category_id !== undefined) updateData.category_id = parseInt(category_id, 10);
      if (is_active !== undefined) updateData.is_active = parseInt(is_active, 10);

      // 处理新上传的图片缩略图
      let thumbnailFile: string | undefined;
      if (req.file) {
        const thumb = await generateThumbnail(req.file.path);
        thumbnailFile = thumb || undefined;
      }

      const product = productService.update(req.params.id, updateData, req.file, thumbnailFile);

      if (!product) {
        res.status(404).json(error('商品不存在', 404));
        return;
      }

      res.json(success(product, '商品更新成功'));
    } catch (err: any) {
      res.status(400).json(error(err.message));
    }
  },

  /**
   * DELETE /api/products/:id - 删除商品
   */
  delete(req: Request, res: Response): void {
    const product = productService.delete(req.params.id);

    if (!product) {
      res.status(404).json(error('商品不存在', 404));
      return;
    }

    res.json(success(null, '商品已删除'));
  },

  /**
   * GET /api/products/categories - 获取分类树
   */
  getCategories(_req: Request, res: Response): void {
    const categories = productService.getCategories();
    res.json(success(categories));
  },
};
