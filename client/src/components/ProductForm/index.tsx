import { useState, useEffect, type FormEvent } from 'react';
import type { Product, Category } from '../../types';
import Button from '../ui/Button';
import Input from '../ui/Input';
import ImageUpload from '../ui/ImageUpload';

export interface ProductFormData {
  title: string;
  description: string;
  price: string;
  stock: string;
  category_id: string;
}

interface ProductFormProps {
  initialData?: Product | null;        // 编辑模式预填数据
  categories: Category[];
  onSubmit: (data: ProductFormData, imageFile: File | null) => Promise<void>;
  uploading: boolean;
  uploadProgress: number;
  submitLabel?: string;
}

export default function ProductForm({
  initialData,
  categories,
  onSubmit,
  uploading,
  uploadProgress,
  submitLabel = '发布商品',
}: ProductFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('0');
  const [categoryId, setCategoryId] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // 编辑模式：预填数据
  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title);
      setDescription(initialData.description || '');
      setPrice(String(initialData.price));
      setStock(String(initialData.stock));
      setCategoryId(initialData.category_id ? String(initialData.category_id) : '');
    }
  }, [initialData]);

  const validate = (): boolean => {
    const errs: Record<string, string> = {};

    if (!title.trim()) errs.title = '请输入商品标题';
    if (!price || isNaN(Number(price)) || Number(price) < 0) errs.price = '请输入合法的价格';
    if (!stock || isNaN(Number(stock)) || Number(stock) < 0) errs.stock = '请输入合法的库存数量';

    // 新建模式必须上传图片
    if (!initialData && !imageFile) {
      errs.image = '请上传商品图片';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    await onSubmit(
      {
        title: title.trim(),
        description: description.trim(),
        price,
        stock,
        category_id: categoryId,
      },
      imageFile
    );
  };

  // 扁平化分类列表
  const flattenCategories = (cats: Category[], prefix = ''): { id: number; label: string }[] => {
    const result: { id: number; label: string }[] = [];
    for (const cat of cats) {
      result.push({ id: cat.id, label: prefix + cat.name });
      if (cat.children && cat.children.length > 0) {
        result.push(...flattenCategories(cat.children, prefix + '  └ '));
      }
    }
    return result;
  };

  const flatCategories = flattenCategories(categories);

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* 商品标题 */}
      <Input
        label="商品标题"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="请输入商品标题"
        error={errors.title}
        disabled={uploading}
      />

      {/* 商品描述 */}
      <div className="w-full">
        <label className="block text-sm font-semibold text-gray-700 mb-1.5">商品描述</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          placeholder="请输入商品描述..."
          className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-xl text-sm
                     focus:outline-none focus:ring-4 focus:ring-primary-100 focus:border-primary-400
                     hover:border-gray-300 transition-all duration-200 resize-none
                     placeholder:text-gray-300"
          disabled={uploading}
        />
      </div>

      {/* 价格 + 库存 */}
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="价格 (¥)"
          type="number"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="0.00"
          min="0"
          step="0.01"
          error={errors.price}
          disabled={uploading}
        />
        <Input
          label="库存"
          type="number"
          value={stock}
          onChange={(e) => setStock(e.target.value)}
          placeholder="0"
          min="0"
          error={errors.stock}
          disabled={uploading}
        />
      </div>

      {/* 分类选择 */}
      <div className="w-full">
        <label className="block text-sm font-semibold text-gray-700 mb-1.5">商品分类</label>
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-xl text-sm
                     focus:outline-none focus:ring-4 focus:ring-primary-100 focus:border-primary-400
                     hover:border-gray-300 transition-all duration-200 bg-white"
          disabled={uploading}
        >
          <option value="">请选择分类</option>
          {flatCategories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.label}
            </option>
          ))}
        </select>
      </div>

      {/* 图片上传 */}
      <div className="w-full">
        <label className="block text-sm font-semibold text-gray-700 mb-1.5">
          商品图片 {!initialData && <span className="text-rose-500">*</span>}
        </label>
        <ImageUpload
          value={imageFile}
          previewUrl={initialData?.image_url || null}
          onChange={setImageFile}
          uploading={uploading}
          progress={uploadProgress}
          error={errors.image}
        />
      </div>

      {/* 提交按钮 */}
      <Button
        type="submit"
        size="lg"
        className="w-full"
        disabled={uploading}
      >
        {uploading ? `上传中 ${uploadProgress}%...` : submitLabel}
      </Button>
    </form>
  );
}
