import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import pool from '../config/db';

export const getLogs = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await pool.query(`
      SELECT l.*, u.email as user_email 
      FROM ugra_core.activity_logs l
      LEFT JOIN ugra_core.users u ON l.user_id = u.id
      ORDER BY l.created_at DESC
      LIMIT 100
    `);
    res.json(result.rows);
  } catch (error) {
    console.error('Ошибка в getLogs:', error);
    res.status(500).json({ message: 'Ошибка при получении логов' });
  }
};