import { Router } from 'express';
import { Role } from '@prisma/client';
import { getStatistics } from './statistics.controller'; // Импортируем из правильного файла
import { verifyToken, checkRole } from '../middleware/auth.middleware';

const router = Router();

// GET /api/admin/statistics
router.get(
  '/statistics', 
  verifyToken, 
  checkRole([Role.ADMIN]), 
  getStatistics
);

export default router;