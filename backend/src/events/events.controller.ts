import { Response } from 'express';
import { Role } from '@prisma/client';
import { AuthRequest } from '../middleware/auth.middleware';
import pool from '../config/db';

// 1. Получить список мероприятий
export const getEvents = async (req: AuthRequest, res: Response): Promise<void> => {
  const { municipality_id, theme_id, status, search } = req.query;
  try {
    let queryText = `
      SELECT e.*, m.name as municipality_name, t.name as theme_name 
      FROM ugra_core.events e
      JOIN ugra_core.municipalities m ON e.municipality_id = m.id
      LEFT JOIN ugra_core.event_themes t ON e.theme_id = t.id
      WHERE 1=1
    `;
    const values: any[] = [];

    if (municipality_id) { 
        values.push(municipality_id); 
        queryText += ` AND e.municipality_id = $${values.length}`; 
    }
    if (theme_id) { 
        values.push(theme_id); 
        queryText += ` AND e.theme_id = $${values.length}`; 
    }
    if (status) { 
        values.push(status); 
        queryText += ` AND e.status = $${values.length}`; 
    }
    if (search) { 
        values.push(`%${search}%`); 
        queryText += ` AND (e.title ILIKE $${values.length} OR e.description ILIKE $${values.length})`; 
    }

    queryText += ' ORDER BY e.event_date DESC';
    const result = await pool.query(queryText, values);
    res.json(result.rows);
  } catch (error) {
    console.error('Ошибка в getEvents:', error);
    res.status(500).json({ message: 'Ошибка при получении мероприятий' });
  }
};

// 1.1. Получить одно мероприятие по ID (с фотографиями)
export const getEventById = async (req: AuthRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  try {
    const queryText = `
      SELECT e.*, m.name as municipality_name, t.name as theme_name 
      FROM ugra_core.events e
      JOIN ugra_core.municipalities m ON e.municipality_id = m.id
      LEFT JOIN ugra_core.event_themes t ON e.theme_id = t.id
      WHERE e.id = $1
    `;
    const result = await pool.query(queryText, [id]);

    if (result.rows.length === 0) {
      res.status(404).json({ message: 'Мероприятие не найдено' });
      return;
    }

    // Получаем привязанные фотографии
    const photosResult = await pool.query(
      `SELECT * FROM ugra_core.event_photos WHERE event_id = $1`,
      [id]
    );

    const event = {
      ...result.rows[0],
      photos: photosResult.rows,
    };

    res.json(event);
  } catch (error) {
    console.error('Ошибка в getEventById:', error);
    res.status(500).json({ message: 'Ошибка при получении мероприятия' });
  }
};

// 2. Создать мероприятие (с транзакцией)
export const createEvent = async (req: AuthRequest, res: Response): Promise<void> => {
  const { municipality_id, title, description, theme_id, location, event_date, status } = req.body;
  const user = req.user!;

  // Валидация
  if (!municipality_id || !title || !event_date) {
    res.status(400).json({ message: 'Отсутствуют обязательные поля' });
    return;
  }

  // Проверка прав
  if (user.role !== Role.ADMIN && user.municipalityId !== municipality_id) {
    res.status(403).json({ message: 'Доступ запрещен: чужой муниципалитет' });
    return;
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const result = await client.query(
      `INSERT INTO ugra_core.events (municipality_id, created_by, title, description, theme_id, location, event_date, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [municipality_id, user.id, title, description, theme_id, location, event_date, status || 'planned']
    );
    
    const newEvent = result.rows[0];

    await client.query(
      `INSERT INTO ugra_core.activity_logs (user_id, action, entity_type, entity_id, description) VALUES ($1, $2, $3, $4, $5)`,
      [user.id, 'CREATE_EVENT', 'events', newEvent.id, `Создано мероприятие: "${title}"`]
    );

    await client.query('COMMIT');
    res.status(201).json(newEvent);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Ошибка в createEvent:', error);
    res.status(500).json({ message: 'Ошибка при создании мероприятия' });
  } finally {
    client.release();
  }
};

// 3. Изменить мероприятие (с транзакцией)
export const updateEvent = async (req: AuthRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  const { title, description, theme_id, location, event_date, status, participants_count } = req.body;
  const user = req.user!;

  const client = await pool.connect();
  try {
    // Проверка существования и прав
    const eventCheck = await client.query('SELECT municipality_id FROM ugra_core.events WHERE id = $1', [id]);
    if (eventCheck.rows.length === 0) { res.status(404).json({ message: 'Мероприятие не найдено' }); return; }
    
    if (user.role !== Role.ADMIN && user.municipalityId !== eventCheck.rows[0].municipality_id) {
      res.status(403).json({ message: 'Нет прав на изменение' });
      return;
    }

    await client.query('BEGIN');

    const result = await client.query(
      `UPDATE ugra_core.events 
       SET title = COALESCE($1, title), 
           description = COALESCE($2, description), 
           theme_id = COALESCE($3, theme_id), 
           location = COALESCE($4, location), 
           event_date = COALESCE($5, event_date), 
           status = COALESCE($6, status), 
           participants_count = COALESCE($7, participants_count), 
           updated_at = CURRENT_TIMESTAMP 
       WHERE id = $8 RETURNING *`,
      [title, description, theme_id, location, event_date, status, participants_count, id]
    );

    await client.query(
      `INSERT INTO ugra_core.activity_logs (user_id, action, entity_type, entity_id, description) VALUES ($1, $2, $3, $4, $5)`,
      [user.id, 'UPDATE_EVENT', 'events', id, `Обновлено мероприятие ID ${id}`]
    );

    await client.query('COMMIT');
    res.json(result.rows[0]);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Ошибка в updateEvent:', error);
    res.status(500).json({ message: 'Ошибка при обновлении мероприятия' });
  } finally {
    client.release();
  }
};

// 4. Загрузить фотоотчет
export const uploadEventPhoto = async (req: AuthRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  const user = req.user!;
  if (!req.file) { res.status(400).json({ message: 'Файл фотоотчета не передан' }); return; }

  const client = await pool.connect();
  try {
    // Проверка прав на мероприятие
    const check = await client.query('SELECT municipality_id FROM ugra_core.events WHERE id = $1', [id]);
    if (check.rows.length === 0) { res.status(404).json({ message: 'Мероприятие не найдено' }); return; }
    if (user.role !== Role.ADMIN && user.municipalityId !== check.rows[0].municipality_id) {
        res.status(403).json({ message: 'Нет прав' }); return;
    }

    await client.query('BEGIN');
    const fileUrl = `/uploads/${req.file.filename}`;
    const result = await client.query(
      `INSERT INTO ugra_core.event_photos (event_id, file_url, uploaded_by) VALUES ($1, $2, $3) RETURNING *`,
      [id, fileUrl, user.id]
    );
    await client.query(
      `INSERT INTO ugra_core.activity_logs (user_id, action, entity_type, entity_id, description) VALUES ($1, $2, $3, $4, $5)`,
      [user.id, 'UPLOAD_PHOTO', 'events', id, `Загружено фото к мероприятию ID ${id}`]
    );
    await client.query('COMMIT');
    res.status(201).json({ message: 'Фото успешно добавлено', photo: result.rows[0] });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Ошибка в uploadEventPhoto:', error);
    res.status(500).json({ message: 'Ошибка при сохранении фото' });
  } finally {
    client.release();
  }
};

// 5. Удаление мероприятия
export const deleteEvent = async (req: AuthRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  const { reason } = req.body;
  const user = req.user!;

  if (!reason) { res.status(400).json({ message: 'Укажите причину удаления' }); return; }

  const client = await pool.connect();
  try {
    const eventCheck = await client.query('SELECT title, municipality_id FROM ugra_core.events WHERE id = $1', [id]);
    if (eventCheck.rows.length === 0) { res.status(404).json({ message: 'Мероприятие не найдено' }); return; }
    
    if (user.role !== Role.ADMIN && user.municipalityId !== eventCheck.rows[0].municipality_id) {
        res.status(403).json({ message: 'Нет прав' }); return;
    }

    await client.query('BEGIN');
    await client.query('DELETE FROM ugra_core.events WHERE id = $1', [id]);
    await client.query(
      `INSERT INTO ugra_core.activity_logs (user_id, action, entity_type, entity_id, description) VALUES ($1, $2, $3, $4, $5)`,
      [user.id, 'DELETE_EVENT', 'events', id, `Удалено: "${eventCheck.rows[0].title}". Причина: ${reason}`]
    );
    await client.query('COMMIT');
    res.json({ message: 'Мероприятие успешно удалено' });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Ошибка в deleteEvent:', error);
    res.status(500).json({ message: 'Ошибка при удалении' });
  } finally {
    client.release();
  }
};