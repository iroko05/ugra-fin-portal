import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
// Определяем локальный тип Role, т.к. @prisma/client не экспортирует Role в этом проекте
export type Role = 'ADMIN' | 'MODERATOR' | 'USER';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_key';

// 1. Исправленные типы (используем string для id и municipalityId, как в Prisma)
export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: Role;
    municipalityId: string | null;
  };
}

// 2. Базовая проверка токена
export const verifyToken = (req: AuthRequest, res: Response, next: NextFunction): void => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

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

// 3. Проверка ролей (например: checkRole(['ADMIN', 'MODERATOR']))
export const checkRole = (allowedRoles: Role[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ message: 'Не авторизован.' });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({ message: 'У вас недостаточно прав.' });
      return;
    }

    next();
  };
};

/**
 * 4. СПЕЦИАЛЬНАЯ ПРОВЕРКА ДЛЯ МОДЕРАТОРОВ
 * Проверяет, что модератор пытается взаимодействовать ТОЛЬКО со своим муниципалитетом.
 * Если это Админ — пропускает всегда.
 */
export const checkMunicipalityAccess = (req: AuthRequest, res: Response, next: NextFunction): void => {
  if (!req.user) {
    res.status(401).json({ message: 'Не авторизован.' });
    return;
  }

  // Админ имеет полный доступ
  if (req.user.role === 'ADMIN') {
    return next();
  }

  // Получаем ID муниципалитета из тела запроса (например, при создании события)
  const requestedMunicipalityId = req.body.municipalityId || req.params.municipalityId;

  // Если модератор пытается работать не со своим муниципалитетом
  if (req.user.role === 'MODERATOR') {
    if (!req.user.municipalityId || req.user.municipalityId !== requestedMunicipalityId) {
      res.status(403).json({ message: 'Вы можете управлять только своим муниципалитетом.' });
      return;
    }
  }

  next();
};