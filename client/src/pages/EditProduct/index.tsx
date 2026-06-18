import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ProductForm, { type ProductFormData } from '../../components/ProductForm';
import { productService } from '../../services/productService';
import type { Product, Category } from '../../types';

export default function EditProductPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [product, setProduct] = useState<Product | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  useEffect(() => {
    Promise.all([
      productService.getById(id!),
      productService.getCategories(),
    ]).then(([productRes, catRes]) => {
      setProduct(productRes.data);
      setCategories(catRes.data);
      setLoading(false);
    }).catch(() => {
      setLoading(false);
    });
  }, [id]);

  const handleSubmit = async (data: ProductFormData, imageFile: File | null) => {
    setUploading(true);
    setUploadProgress(0);

    try {
      await productService.update(
        id!,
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

      navigate(`/products/${id}`);
    } catch (err: any) {
      alert(err.message || '更新失败');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-20 text-gray-400">
        <p className="text-6xl mb-4">🔍</p>
        <p>商品不存在</p>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-2">编辑商品</h1>
      <p className="text-sm text-gray-400 mb-8">修改 {product.title} 的信息</p>

      <div className="bg-white rounded-lg shadow-sm p-6">
        <ProductForm
          initialData={product}
          categories={categories}
          onSubmit={handleSubmit}
          uploading={uploading}
          uploadProgress={uploadProgress}
          submitLabel="保存修改"
        />
      </div>
    </div>
  );
}
