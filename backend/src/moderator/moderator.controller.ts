import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import pool from '../config/db';

// 1. Получить мероприятия текущего модератора
export const getMyEvents = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const result = await pool.query(
      `SELECT * FROM ugra_core.events WHERE created_by = $1 ORDER BY id DESC`,
      [userId]
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Ошибка получения мероприятий модератора:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

// 2. Добавление мероприятия
export const createEvent = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, description } = req.body;
    const userId = req.user?.id;

    // Получаем municipalityId из профиля пользователя
    const userRes = await pool.query(
      `SELECT "municipalityId" FROM ugra_core.users WHERE id = $1`,
      [userId]
    );
    
    const municipalityId = userRes.rows[0]?.municipalityId;

    if (!municipalityId) {
      res.status(400).json({ message: 'За вашим аккаунтом модератора не закреплен муниципалитет в базе данных' });
      return;
    }

    // Явная проверка: если муниципалитет отсутствует в таблице municipalities, создаем его
    const municipalityCheck = await pool.query(
      `SELECT id FROM ugra_core.municipalities WHERE id = $1`,
      [municipalityId]
    );

    if (municipalityCheck.rows.length === 0) {
      await pool.query(
        `INSERT INTO ugra_core.municipalities (id, name) VALUES ($1, $2)`,
        [municipalityId, `Муниципалитет ${municipalityId}`]
      );
    }

    // Запись мероприятия в БД
    const eventResult = await pool.query(
      `INSERT INTO ugra_core.events (title, description, municipality_id, created_by) 
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [title, description, municipalityId, userId]
    );
    const newEvent = eventResult.rows[0];

    // Запись в журнал действий (audit log)
    await pool.query(
      `INSERT INTO ugra_core.activity_logs (user_id, action, entity_type, entity_id, description) 
       VALUES ($1, $2, $3, $4, $5)`,
      [userId, 'CREATE_EVENT', 'events', newEvent.id, `Модератор добавил мероприятие: "${title}"`]
    );

    res.status(201).json({ message: 'Мероприятие успешно создано', event: newEvent });
  } catch (error) {
    console.error('Ошибка создания мероприятия:', error);
    res.status(500).json({ message: 'Ошибка сервера при создании' });
  }
};

// 3. Статистика и детальная информация о муниципалитете модератора
export const getMunicipalityStats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    
    // Получаем municipalityId пользователя
    const userRes = await pool.query(
      `SELECT "municipalityId" FROM ugra_core.users WHERE id = $1`,
      [userId]
    );
    const municipalityId = userRes.rows[0]?.municipalityId;

    if (!municipalityId) {
      res.json({ municipality_name: 'Не назначен', municipality_id: null, total_events: 0, events: [] });
      return;
    }

    // Получаем данные муниципалитета
    const muniRes = await pool.query(
      `SELECT * FROM ugra_core.municipalities WHERE id = $1`,
      [municipalityId]
    );
    const municipality = muniRes.rows[0] || { id: municipalityId, name: `Муниципалитет ${municipalityId}` };

    // Получаем список всех мероприятий этого муниципалитета
    const eventsRes = await pool.query(
      `SELECT * FROM ugra_core.events WHERE municipality_id = $1 ORDER BY id DESC`,
      [municipalityId]
    );

    res.json({
      municipality_name: municipality.name,
      municipality_id: municipality.id,
      total_events: eventsRes.rows.length,
      events: eventsRes.rows
    });
  } catch (error) {
    console.error('Ошибка статистики муниципалитета:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};