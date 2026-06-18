import { useState, useRef, useCallback, type DragEvent, type ChangeEvent } from 'react';

interface ImageUploadProps {
  value: File | null;
  previewUrl: string | null;
  onChange: (file: File | null) => void;
  uploading: boolean;
  progress: number;
  error?: string;
}

export default function ImageUpload({
  value,
  previewUrl,
  onChange,
  uploading,
  progress,
  error,
}: ImageUploadProps) {
  const [dragging, setDragging] = useState(false);
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const dragCounter = useRef(0);

  const displayPreview = localPreview || previewUrl;

  const handleFile = useCallback(
    (file: File | null) => {
      if (localPreview) URL.revokeObjectURL(localPreview);

      if (file) {
        const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
        if (!allowedTypes.includes(file.type)) {
          onChange(null);
          setLocalPreview(null);
          return;
        }
        if (file.size > 5 * 1024 * 1024) {
          onChange(null);
          setLocalPreview(null);
          return;
        }
        setLocalPreview(URL.createObjectURL(file));
      } else {
        setLocalPreview(null);
      }
      onChange(file);
    },
    [localPreview, onChange]
  );

  // 拖拽事件
  const handleDragEnter = (e: DragEvent) => { e.preventDefault(); e.stopPropagation(); dragCounter.current++; setDragging(true); };
  const handleDragLeave = (e: DragEvent) => { e.preventDefault(); e.stopPropagation(); dragCounter.current--; if (dragCounter.current === 0) setDragging(false); };
  const handleDragOver = (e: DragEvent) => { e.preventDefault(); e.stopPropagation(); };
  const handleDrop = (e: DragEvent) => {
    e.preventDefault(); e.stopPropagation();
    setDragging(false); dragCounter.current = 0;
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) handleFile(file);
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    handleFile(e.target.files?.[0] || null);
  };

  const handleRemove = () => {
    if (localPreview) URL.revokeObjectURL(localPreview);
    setLocalPreview(null); onChange(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="w-full">
      <input
        ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={handleInputChange} className="hidden"
      />

      <div
        onClick={() => !uploading && inputRef.current?.click()}
        onDragEnter={handleDragEnter} onDragLeave={handleDragLeave}
        onDragOver={handleDragOver} onDrop={handleDrop}
        className={`
          relative border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer
          transition-all duration-200 min-h-[200px] flex flex-col items-center justify-center
          ${dragging
            ? 'border-primary-400 bg-primary-50 scale-[1.02] shadow-lg'
            : displayPreview
              ? 'border-gray-200 bg-gray-50 hover:border-gray-300'
              : 'border-gray-300 bg-white hover:border-primary-300 hover:bg-primary-50/30'
          }
          ${uploading ? 'pointer-events-none opacity-70' : ''}
          ${error ? 'border-rose-400 bg-rose-50/50' : ''}
        `}
      >
        {uploading ? (
          /* 上传进度 */
          <div className="w-full max-w-xs">
            <div className="flex items-center gap-3 text-sm text-gray-600 mb-3">
              <svg className="animate-spin h-5 w-5 text-primary-500" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              <span className="font-medium">上传中...</span>
              <span className="ml-auto font-bold text-primary-500">{Math.round(progress)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
              <div
                className="bg-gradient-to-r from-primary-400 to-primary-500 h-full rounded-full
                           transition-all duration-300 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        ) : displayPreview ? (
          /* 预览 */
          <div className="relative w-full">
            <img src={displayPreview} alt="预览" className="max-h-64 mx-auto rounded-xl object-contain" />
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); handleRemove(); }}
              className="absolute -top-2 -right-2 w-8 h-8 bg-rose-500 text-white rounded-full
                         flex items-center justify-center hover:bg-rose-600 transition-colors
                         shadow-lg text-lg leading-none font-bold"
            >×</button>
            <p className="text-xs text-gray-400 mt-3">点击或拖拽更换图片</p>
          </div>
        ) : dragging ? (
          <div className="text-primary-400">
            <svg className="w-14 h-14 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            <p className="text-sm font-semibold">释放文件以上传</p>
          </div>
        ) : (
          <div className="text-gray-400">
            <svg className="w-12 h-12 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="text-sm font-semibold mb-1">点击选择图片或拖拽文件到此处</p>
            <p className="text-xs text-gray-350">支持 JPG、PNG、WebP、GIF，最大 5MB</p>
          </div>
        )}
      </div>
      {error && <p className="mt-2 text-xs text-rose-500 font-medium">{error}</p>}
    </div>
  );
}
