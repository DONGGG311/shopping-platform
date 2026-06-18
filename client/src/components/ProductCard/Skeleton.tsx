import { Skeleton, SkeletonLine } from '../ui/Skeleton';

/**
 * 商品卡片骨架屏
 */
export default function ProductCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
      {/* 图片占位 */}
      <Skeleton className="aspect-square w-full" rounded="none" />

      {/* 信息占位 */}
      <div className="p-3 space-y-2.5">
        {/* 标题 */}
        <SkeletonLine width="80%" />

        {/* 分类标签 */}
        <Skeleton className="h-5 w-16" rounded="full" />

        {/* 价格 + 库存 */}
        <div className="flex items-end justify-between pt-1">
          <Skeleton className="h-6 w-20" rounded="md" />
          <Skeleton className="h-3 w-12" rounded="md" />
        </div>
      </div>
    </div>
  );
}

/**
 * 商品列表骨架（网格布局）
 */
export function ProductGridSkeleton({ count = 10 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

/**
 * 商品详情页骨架
 */
export function ProductDetailSkeleton() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* 图片 */}
          <Skeleton className="aspect-square w-full min-h-[400px]" rounded="none" />

          {/* 详情 */}
          <div className="p-8 space-y-5">
            <Skeleton className="h-6 w-24" rounded="full" />
            <SkeletonLine width="90%" />
            <SkeletonLine width="60%" />
            <Skeleton className="h-10 w-32" rounded="lg" />
            <div className="space-y-2 pt-4">
              <SkeletonLine width="100%" />
              <SkeletonLine width="100%" />
              <SkeletonLine width="40%" />
            </div>
            <div className="pt-6 flex gap-3">
              <Skeleton className="h-12 flex-1" rounded="xl" />
              <Skeleton className="h-12 flex-1" rounded="xl" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
