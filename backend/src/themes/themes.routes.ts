import { Router } from 'express';
import { getThemes, createTheme } from './themes.controller';
import { verifyToken, checkRole } from '../middleware/auth.middleware';

const router = Router();

router.get('/', getThemes);
router.post('/', verifyToken, checkRole(['admin']), createTheme);

export default router;