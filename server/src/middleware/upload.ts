import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import sharp from 'sharp';

const UPLOADS_DIR = path.join(__dirname, '..', '..', 'uploads');

// 确保上传目录存在
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const filename = `${uuidv4()}${ext}`;
    cb(null, filename);
  },
});

// 只允许图片格式
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

const fileFilter = (
  _req: Express.Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  if (ALLOWED_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('仅支持 JPEG、PNG、WebP 格式的图片'));
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
  },
});

/**
 * 生成缩略图（200x200，保持比例）
 * @param originalPath 原始文件路径
 * @returns 缩略图文件名，失败返回 null
 */
export async function generateThumbnail(originalPath: string): Promise<string | null> {
  try {
    const ext = path.extname(originalPath);
    const thumbFilename = `thumb_${uuidv4()}${ext}`;
    const thumbPath = path.join(UPLOADS_DIR, thumbFilename);

    await sharp(originalPath)
      .resize(200, 200, { fit: 'inside', withoutEnlargement: true })
      .toFile(thumbPath);

    console.log(`[Upload] 缩略图已生成: ${thumbFilename}`);
    return thumbFilename;
  } catch (err) {
    console.error('[Upload] 缩略图生成失败:', err);
    return null;
  }
}

/**
 * 删除文件（含缩略图）
 */
export function removeUploadFile(filename: string | null, thumbFilename?: string | null): void {
  if (filename) {
    const filePath = path.join(UPLOADS_DIR, filename);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }
  if (thumbFilename) {
    const thumbPath = path.join(UPLOADS_DIR, thumbFilename);
    if (fs.existsSync(thumbPath)) {
      fs.unlinkSync(thumbPath);
    }
  }
}
