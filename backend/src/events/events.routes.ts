import { Router } from 'express';
import { getEvents, createEvent, updateEvent, uploadEventPhoto } from './events.controller';
import { verifyToken, checkRole } from '../middleware/auth.middleware';
import { upload } from '../config/multer';

const router = Router();

// Публичный роут
router.get('/', getEvents);

// Защищенные роуты (Админ и Модератор)
router.post('/', verifyToken, checkRole(['admin', 'moderator']), createEvent);
router.put('/:id', verifyToken, checkRole(['admin', 'moderator']), updateEvent);

// Роут загрузки фото (1 мероприятие -> много картинок)
router.post('/:id/photos', verifyToken, checkRole(['admin', 'moderator']), upload.single('photo'), uploadEventPhoto);

export default router;