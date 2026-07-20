import { Router } from 'express';
import { Role } from '@prisma/client';
import { getMyEvents, createEvent, getMunicipalityStats } from './moderator.controller';
import { verifyToken, checkRole } from '../middleware/auth.middleware';
import multer from 'multer';

const upload = multer({ dest: 'uploads/' });
const router = Router();

// Все роуты защищены: проверяем токен и роль модератора/админа
router.use(verifyToken, checkRole([Role.MODERATOR, Role.ADMIN]));

router.get('/events', getMyEvents);
router.post('/events', upload.single('photo'), createEvent);
router.get('/statistics', getMunicipalityStats);

export default router;