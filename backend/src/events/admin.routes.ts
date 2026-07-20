import { Router } from 'express';
import { Role } from '@prisma/client';
// Исправьте путь к вашему контроллеру статистики (например, так):
import { getStatistics } from '../statistics/statistics.controller'; 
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