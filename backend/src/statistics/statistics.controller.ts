import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import pool from '../config/db';

export const getStatistics = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const [usersRes, munRes, eventsRes] = await Promise.all([
      pool.query('SELECT COUNT(*) FROM ugra_core.users'),
      pool.query('SELECT COUNT(*) FROM ugra_core.municipalities'),
      pool.query('SELECT COUNT(*) FROM ugra_core.events'),
    ]);

    res.json({
      totalUsers: parseInt(usersRes.rows[0].count, 10),
      totalMunicipalities: parseInt(munRes.rows[0].count, 10),
      totalEvents: parseInt(eventsRes.rows[0].count, 10),
    });
  } catch (error) {
    console.error('Ошибка в getStatistics:', error);
    res.status(500).json({ message: 'Ошибка при получении статистики' });
  }
};