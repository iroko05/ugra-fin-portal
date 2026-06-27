import { Request, Response } from 'express';
import pool from '../config/db';

// 1. Получить все муниципалитеты (Публичный роут для карты и списков)
export const getAllMunicipalities = async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await pool.query(
      'SELECT id, name, description, population, coordinates, svg_id FROM municipalities ORDER BY name ASC'
    );
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка при получении списка муниципалитетов ХМАО' });
  }
};

// 2. Получить один муниципалитет по ID (с базовой статистикой)
export const getMunicipalityById = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  try {
    const result = await pool.query('SELECT * FROM municipalities WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      res.status(404).json({ message: 'Муниципалитет не найден' });
      return;
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка при получении данных муниципалитета' });
  }
};

// 3. Обновить данные муниципалитета (Только для Администратора)
export const updateMunicipality = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const { description, population, coordinates, svg_id } = req.body;

  try {
    const result = await pool.query(
      `UPDATE municipalities 
       SET description = COALESCE($1, description), 
           population = COALESCE($2, population), 
           coordinates = COALESCE($3, coordinates), 
           svg_id = COALESCE($4, svg_id),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $5 RETURNING *`,
      [description, population, coordinates, svg_id, id]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ message: 'Муниципалитет не найден' });
      return;
    }

    // Логируем действие в ИБ-журнал (в ТЗ требуется аудит изменений)
    // Так как этот роут защищен middleware, мы берем id админа из req.user (сделаем в следующем шаге)
    const adminId = (req as any).user?.id;
    await pool.query(
      `INSERT INTO activity_logs (user_id, action, entity_type, entity_id, description) 
       VALUES ($1, $2, $3, $4, $5)`,
      [adminId, 'UPDATE_MUNICIPALITY', 'municipalities', id, `Обновлены данные муниципалитета ${result.rows[0].name}`]
    );

    res.json({ message: 'Данные успешно обновлены', municipality: result.rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка при обновлении муниципалитета' });
  }
};