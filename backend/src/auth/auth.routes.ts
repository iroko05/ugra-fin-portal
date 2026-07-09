import { Router } from 'express';
import { login, register, getMe } from '../auth/auth.controller';
import { verifyToken } from '../middleware/auth.middleware'; // Импортируем верную функцию

const router = Router();

router.post('/login', login);
router.post('/register', register);

// Маршрут для личного кабинета
// Используем verifyToken, так как именно эта функция найдена в вашем middleware
router.get('/me', verifyToken, getMe);

export default router;