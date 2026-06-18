import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ProductForm, { type ProductFormData } from '../../components/ProductForm';
import { productService } from '../../services/productService';
import type { Category } from '../../types';

export default function CreateProductPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  useEffect(() => {
    productService.getCategories().then((res) => setCategories(res.data));
  }, []);

  const handleSubmit = async (data: ProductFormData, imageFile: File | null) => {
    setUploading(true);
    setUploadProgress(0);

    try {
      await productService.create(
        {
          title: data.title,
          description: data.description || undefined,
          price: parseFloat(data.price),
          stock: parseInt(data.stock, 10) || 0,
          category_id: data.category_id ? parseInt(data.category_id, 10) : undefined,
        },
        imageFile,
        (percent) => setUploadProgress(percent)
      );

      navigate('/');
    } catch (err: any) {
      alert(err.message || '创建失败');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-2">发布商品</h1>
      <p className="text-sm text-gray-400 mb-8">填写商品信息并上传图片</p>

      <div className="bg-white rounded-lg shadow-sm p-6">
        <ProductForm
          categories={categories}
          onSubmit={handleSubmit}
          uploading={uploading}
          uploadProgress={uploadProgress}
          submitLabel="发布商品"
        />
      </div>
    </div>
  );
}
