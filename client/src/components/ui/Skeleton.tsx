interface SkeletonProps {
  className?: string;
  style?: React.CSSProperties;
  rounded?: 'sm' | 'md' | 'lg' | 'xl' | 'full' | 'none';
}

const roundedMap = {
  none: '',
  sm: 'rounded-sm',
  md: 'rounded-md',
  lg: 'rounded-lg',
  xl: 'rounded-xl',
  full: 'rounded-full',
};

/**
 * 骨架屏基础组件 — 带 shimmer 动画
 */
export function Skeleton({ className = '', rounded = 'md', style }: SkeletonProps) {
  return (
    <div
      style={style}
      className={`
        bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200
        bg-[length:200%_100%] animate-shimmer
        ${roundedMap[rounded]}
        ${className}
      `}
    />
  );
}

/**
 * 文字行骨架
 */
export function SkeletonLine({ width = '100%', className = '' }: { width?: string; className?: string }) {
  return (
    <Skeleton
      className={`h-4 ${className}`}
      rounded="md"
      style={{ width }}
    />
  );
}

/**
 * 头像圆形骨架
 */
export function SkeletonAvatar({ size = 40 }: { size?: number }) {
  return (
    <Skeleton
      className="flex-shrink-0"
      rounded="full"
      style={{ width: size, height: size }}
    />
  );
}
