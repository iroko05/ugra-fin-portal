import { Router } from 'express';
import { Role } from '@prisma/client';
import { 
  getEvents, 
  getEventById, 
  createEvent, 
  updateEvent, 
  uploadEventPhoto, 
  deleteEvent 
} from './events.controller';
import { verifyToken, checkRole, checkMunicipalityAccess } from '../middleware/auth.middleware';
import { upload } from '../config/multer';

const router = Router();

// Получение списка всех мероприятий (доступно всем)
router.get('/', getEvents);

// Получение конкретного мероприятия по ID (доступно всем)
router.get('/:id', getEventById);

// Создание мероприятия (проверяем роль + доступ к муниципалитету)
router.post('/', 
  verifyToken, 
  checkRole([Role.ADMIN, Role.MODERATOR]), 
  checkMunicipalityAccess, 
  createEvent
);

// Изменение мероприятия (проверяем роль + доступ к муниципалитету)
router.put('/:id', 
  verifyToken, 
  checkRole([Role.ADMIN, Role.MODERATOR]), 
  checkMunicipalityAccess, 
  updateEvent
);

// Удаление мероприятия (только админ)
router.delete('/:id', 
  verifyToken, 
  checkRole([Role.ADMIN]), 
  deleteEvent
);

// Загрузка фото для мероприятия (проверяем роль + доступ к муниципалитету)
router.post('/:id/photos', 
  verifyToken, 
  checkRole([Role.ADMIN, Role.MODERATOR]), 
  checkMunicipalityAccess, 
  upload.single('photo'), 
  uploadEventPhoto
);

export default router;