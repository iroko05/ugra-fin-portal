import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_key';

export const verifyToken = (req: any, res: Response, next: NextFunction): void => {
  // Выводим все заголовки, чтобы увидеть, доходит ли Authorization
  console.log('DEBUG: Все заголовки:', req.headers);

  const authHeader = req.headers['authorization'];

  if (!authHeader) {
    console.error('DEBUG: Заголовок Authorization отсутствует!');
    res.status(401).json({ message: 'Доступ запрещен. Токен отсутствует.' });
    return;
  }

  // Ожидаем: "Bearer <token>"
  const token = authHeader.split(' ')[1];

  if (!token) {
     res.status(401).json({ message: 'Формат токена неверен.' });
     return;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded; // Сохраняем юзера
    next();
  } catch (error) {
    console.error('DEBUG: Ошибка проверки токена:', error);
    res.status(403).json({ message: 'Невалидный или просроченный токен.' });
  }
};