import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../config/db';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_key';

// 1. Регистрация нового пользователя (для Админа или создания первых модераторов)
export const register = async (req: Request, res: Response): Promise<void> => {
  const { email, password, role, municipality_id } = req.body;

  try {
    // Проверяем, существует ли уже такой email
    const userExists = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (userExists.rows.length > 0) {
      res.status(400).json({ message: 'Пользователь с таким email уже зарегистрирован' });
      return;
    }

    // Хэшируем пароль (соль = 10 раундов)
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Сохраняем в базу данных
    const newUser = await pool.query(
      `INSERT INTO users (email, password_hash, role, municipality_id) 
       VALUES ($1, $2, $3, $4) RETURNING id, email, role, municipality_id`,
      [email, passwordHash, role || 'user', municipality_id || null]
    );

    // Записываем действие в лог ИБ (SIEM-аудит)
    await pool.query(
      `INSERT INTO activity_logs (user_id, action, entity_type, entity_id, description) 
       VALUES ($1, $2, $3, $4, $5)`,
      [newUser.rows[0].id, 'CREATE_USER', 'users', newUser.rows[0].id, `Зарегистрирован пользователь с ролью ${role}`]
    );

    res.status(201).json({
      message: 'Пользователь успешно создан',
      user: newUser.rows[0],
    });
  } catch (error: any) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка сервера при регистрации' });
  }
};

// 2. Вход в систему (Login)
export const login = async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body;

  try {
    // Ищем пользователя
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0) {
      res.status(400).json({ message: 'Неверный email или пароль' });
      return;
    }

    const user = result.rows[0];

    // Проверяем, активен ли аккаунт
    if (!user.is_active) {
      res.status(403).json({ message: 'Ваш аккаунт заблокирован администратором' });
      return;
    }

    // Проверяем пароль
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      res.status(400).json({ message: 'Неверный email или пароль' });
      return;
    }

    // Генерируем JWT токен (срок действия — 24 часа)
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, municipality_id: user.municipality_id },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Логируем успешный вход
    await pool.query(
      `INSERT INTO activity_logs (user_id, action, description) VALUES ($1, $2, $3)`,
      [user.id, 'LOGIN', `Успешный вход в систему`]
    );

    // Возвращаем токен и базовую инфу о юзере (без хэша пароля!)
    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        municipality_id: user.municipality_id,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка сервера при авторизации' });
  }
};