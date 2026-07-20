import { Router } from 'express';
import { Role } from '@prisma/client';
import { getThemes, createTheme } from './themes.controller';
import { verifyToken, checkRole } from '../middleware/auth.middleware';

const router = Router();

router.get('/', getThemes);
router.post('/', verifyToken, checkRole([Role.ADMIN]), createTheme);

export default router;