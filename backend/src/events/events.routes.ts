import { Router } from 'express';
// Оставляем только один импорт всех функций из контроллера
import { getEvents, createEvent, updateEvent, uploadEventPhoto, deleteEvent } from './events.controller';
import { verifyToken, checkRole } from '../middleware/auth.middleware';
import { upload } from '../config/multer';

const router = Router();

router.get('/', getEvents);
router.post('/', verifyToken, checkRole(['admin', 'moderator']), createEvent);
router.put('/:id', verifyToken, checkRole(['admin', 'moderator']), updateEvent);
// Теперь deleteEvent определен и будет корректно работать
router.delete('/:id', verifyToken, checkRole(['admin']), deleteEvent);
router.post('/:id/photos', verifyToken, checkRole(['admin', 'moderator']), upload.single('photo'), uploadEventPhoto);

export default router;