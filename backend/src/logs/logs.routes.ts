import { Router } from 'express';
import { Role } from '@prisma/client';
import { getLogs } from './logs.controller';
import { verifyToken, checkRole } from '../middleware/auth.middleware';

const router = Router();

router.get('/', verifyToken, checkRole([Role.ADMIN]), getLogs);

export default router;