import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import pool from '../config/db';

// 1. Получить список мероприятий
export const getEvents = async (req: AuthRequest, res: Response): Promise<void> => {
  const { municipality_id, theme_id, status, search } = req.query;
  try {
    // Используем схему ugra_core
    let queryText = `
      SELECT e.*, m.name as municipality_name, t.name as theme_name 
      FROM ugra_core.events e
      JOIN ugra_core.municipalities m ON e.municipality_id = m.id
      LEFT JOIN ugra_core.event_themes t ON e.theme_id = t.id
      WHERE 1=1
    `;
    const values: any[] = [];
    if (municipality_id) { values.push(municipality_id); queryText += ` AND e.municipality_id = $${values.length}`; }
    if (theme_id) { values.push(theme_id); queryText += ` AND e.theme_id = $${values.length}`; }
    if (status) { values.push(status); queryText += ` AND e.status = $${values.length}`; }
    if (search) { values.push(`%${search}%`); queryText += ` AND (e.title ILIKE $${values.length} OR e.description ILIKE $${values.length})`; }
    queryText += ' ORDER BY e.event_date DESC';
    const result = await pool.query(queryText, values);
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка при получении мероприятий' });
  }
};

// 2. Создать мероприятие
export const createEvent = async (req: AuthRequest, res: Response): Promise<void> => {
  const { municipality_id, title, description, theme_id, location, event_date, status } = req.body;
  const user = req.user!;
  if (user.role === 'moderator' && user.municipality_id !== parseInt(municipality_id, 10)) {
    res.status(403).json({ message: 'Вы можете создавать мероприятия только для своего муниципального образования' });
    return;
  }
  try {
    const result = await pool.query(
      `INSERT INTO ugra_core.events (municipality_id, created_by, title, description, theme_id, location, event_date, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [municipality_id, user.id, title, description, theme_id, location, event_date, status || 'planned']
    );
    const newEvent = result.rows[0];
    await pool.query(
      `INSERT INTO ugra_core.activity_logs (user_id, action, entity_type, entity_id, description) VALUES ($1, $2, $3, $4, $5)`,
      [user.id, 'CREATE_EVENT', 'events', newEvent.id, `Создано мероприятие: "${title}"`]
    );
    res.status(201).json(newEvent);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка при создании мероприятия' });
  }
};

// 3. Изменить мероприятие
export const updateEvent = async (req: AuthRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  const { title, description, theme_id, location, event_date, status, participants_count } = req.body;
  const user = req.user!;
  try {
    const eventCheck = await pool.query('SELECT * FROM ugra_core.events WHERE id = $1', [id]);
    if (eventCheck.rows.length === 0) { res.status(404).json({ message: 'Мероприятие не найдено' }); return; }
    const currentEvent = eventCheck.rows[0];
    if (user.role === 'moderator' && user.municipality_id !== currentEvent.municipality_id) {
      res.status(403).json({ message: 'У вас нет прав изменять мероприятия чужого муниципалитета' });
      return;
    }
    const result = await pool.query(
      `UPDATE ugra_core.events SET title = COALESCE($1, title), description = COALESCE($2, description), theme_id = COALESCE($3, theme_id), location = COALESCE($4, location), event_date = COALESCE($5, event_date), status = COALESCE($6, status), participants_count = COALESCE($7, participants_count), updated_at = CURRENT_TIMESTAMP WHERE id = $8 RETURNING *`,
      [title, description, theme_id, location, event_date, status, participants_count, id]
    );
    await pool.query(
      `INSERT INTO ugra_core.activity_logs (user_id, action, entity_type, entity_id, description) VALUES ($1, $2, $3, $4, $5)`,
      [user.id, 'UPDATE_EVENT', 'events', id, `Обновлено мероприятие ID ${id}`]
    );
    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка при обновлении мероприятия' });
  }
};

// 4. Загрузить фотоотчет
export const uploadEventPhoto = async (req: AuthRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  const user = req.user!;
  if (!req.file) { res.status(400).json({ message: 'Файл фотоотчета не передан' }); return; }
  try {
    const fileUrl = `/uploads/${req.file.filename}`;
    const result = await pool.query(
      `INSERT INTO ugra_core.event_photos (event_id, file_url, uploaded_by) VALUES ($1, $2, $3) RETURNING *`,
      [id, fileUrl, user.id]
    );
    await pool.query(
      `INSERT INTO ugra_core.activity_logs (user_id, action, entity_type, entity_id, description) VALUES ($1, $2, $3, $4, $5)`,
      [user.id, 'UPLOAD_PHOTO', 'events', id, `Загружено фото к мероприятию ID ${id}`]
    );
    res.status(201).json({ message: 'Фото успешно добавлено', photo: result.rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка при сохранении фотоотчета' });
  }
};

// 5. Удаление мероприятия
export const deleteEvent = async (req: AuthRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  const { reason } = req.body;
  const user = req.user!;
  if (!reason) { res.status(400).json({ message: 'Необходимо указать причину удаления' }); return; }
  try {
    const eventCheck = await pool.query('SELECT title FROM ugra_core.events WHERE id = $1', [id]);
    if (eventCheck.rows.length === 0) { res.status(404).json({ message: 'Мероприятие не найдено' }); return; }
    await pool.query('DELETE FROM ugra_core.events WHERE id = $1', [id]);
    await pool.query(
      `INSERT INTO ugra_core.activity_logs (user_id, action, entity_type, entity_id, description) VALUES ($1, $2, $3, $4, $5)`,
      [user.id, 'DELETE_EVENT', 'events', id, `Удалено: "${eventCheck.rows[0].title}". Причина: ${reason}`]
    );
    res.json({ message: 'Мероприятие успешно удалено' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка при удалении' });
  }
};