import { Request, Response } from 'express';
import pool from '../config/db';

// Получение списка всех тематик
export const getThemes = async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await pool.query('SELECT * FROM event_themes ORDER BY name ASC');
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка при получении тематик' });
  }
};

// Создание новой тематики (доступно только админу)
export const createTheme = async (req: Request, res: Response): Promise<void> => {
  const { name, description } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO event_themes (name, description) VALUES ($1, $2) RETURNING *',
      [name, description]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка при создании тематики' });
  }
};