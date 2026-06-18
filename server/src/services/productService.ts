import { productModel } from '../models/productModel';
import { CreateProductInput, UpdateProductInput } from '../types';
import { removeUploadFile } from '../middleware/upload';
import path from 'path';
import fs from 'fs';

const UPLOADS_DIR = path.join(__dirname, '..', '..', 'uploads');

export const productService = {
  /**
   * 获取商品列表（分页 + 筛选）
   */
  getList(params: { category_id?: number; keyword?: string; page: number; pageSize: number }) {
    const { page, pageSize } = params;
    const offset = (page - 1) * pageSize;

    const result = productModel.findAll({
      category_id: params.category_id,
      keyword: params.keyword,
      offset,
      limit: pageSize,
    });

    return {
      list: result.list,
      total: result.total,
      page,
      pageSize,
    };
  },

  /**
   * 获取商品详情
   */
  getById(id: string) {
    return productModel.findById(id);
  },

  /**
   * 创建商品（含图片处理）
   */
  create(input: CreateProductInput, imageFile?: Express.Multer.File, thumbnailFile?: string) {
    const data: any = { ...input };

    if (imageFile) {
      data.image_url = `/uploads/${imageFile.filename}`;
    }
    if (thumbnailFile) {
      data.thumbnail_url = `/uploads/${thumbnailFile}`;
    }

    return productModel.create(data);
  },

  /**
   * 更新商品（含图片替换）
   */
  update(
    id: string,
    input: UpdateProductInput,
    imageFile?: Express.Multer.File,
    thumbnailFile?: string
  ) {
    const existing = productModel.findById(id);
    if (!existing) return null;

    const data: any = { ...input };

    // 如果上传了新图片，删除旧图片
    if (imageFile) {
      if (existing.image_url) {
        const oldFilename = path.basename(existing.image_url);
        const oldThumbFilename = existing.thumbnail_url
          ? path.basename(existing.thumbnail_url)
          : undefined;
        removeUploadFile(oldFilename, oldThumbFilename);
      }
      data.image_url = `/uploads/${imageFile.filename}`;
      data.thumbnail_url = thumbnailFile ? `/uploads/${thumbnailFile}` : null;
    }

    return productModel.update(id, data);
  },

  /**
   * 删除商品（含关联图片清理）
   */
  delete(id: string) {
    const existing = productModel.findById(id);
    if (!existing) return null;

    // 删除关联的图片文件
    if (existing.image_url) {
      const filename = path.basename(existing.image_url);
      const thumbFilename = existing.thumbnail_url
        ? path.basename(existing.thumbnail_url)
        : undefined;
      removeUploadFile(filename, thumbFilename);
    }

    return productModel.delete(id);
  },

  /**
   * 获取分类
   */
  getCategories() {
    return productModel.getCategoriesTree();
  },
};
