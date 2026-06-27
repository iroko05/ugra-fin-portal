import multer from 'multer';
import path from 'path';
import { Request } from 'express';

// Настройка хранилища: файлы будут падать в папку backend/uploads/
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    // Генерация уникального имени: timestamp + случайное число
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

// Фильтр файлов: пропускаем только изображения
const fileFilter = (req: Request, file: Express.Multer.File | any, cb: multer.FileFilterCallback) => {
  const allowedTypes = /jpeg|jpg|png/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  }
  cb(new Error('Разрешены только изображения форматов JPG, JPEG и PNG!'));
};

export const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // Лимит 5 МБ
  fileFilter: fileFilter
});