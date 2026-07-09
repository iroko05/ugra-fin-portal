import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_key';

// Расширяем стандартный тип Request в Express, чтобы хранить там данные авторизованного юзера
export interface AuthRequest extends Request {
  user?: {
    id: number;
    email: string;
    role: string;
    municipality_id: number | null;
  };
}

// Проверка наличия валидного токена
export const verifyToken = (req: AuthRequest, res: Response, next: NextFunction): void => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Ожидаем формат "Bearer TOKEN"

  if (!token) {
    res.status(401).json({ message: 'Доступ запрещен. Токен отсутствует.' });
    return;
  }
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    req.user = decoded;
    next();
  } catch (error) {
    res.status(403).json({ message: 'Невалидный или просроченный токен.' });
  }
};

// Проверка прав ролей (передаем массив разрешенных ролей, например ['admin', 'moderator'])
export const checkRole = (allowedRoles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ message: 'Не авторизован.' });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({ message: 'У вас недостаточно прав для выполнения этого действия.' });
      return;
    }

    next();
  };
};