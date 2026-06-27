import { Router } from 'express';
import pool from '../config/db'; // Импортируй пул из папки config

const router = Router();

// Твой новый эндпоинт
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM municipalities');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Ошибка при получении данных о муниципалитетах' });
  }
});

export default router;