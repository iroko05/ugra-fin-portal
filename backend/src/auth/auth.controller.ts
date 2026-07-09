import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../config/db';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_key';

export const login = async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body;

  try {
    const result = await pool.query('SELECT * FROM ugra_core.users WHERE email = $1', [email]);
    
    if (result.rows.length === 0) {
      res.status(400).json({ message: 'Неверный email или пароль' });
      return;
    }

    const user = result.rows[0];

    // Проверка статуса (исправлено на is_active)
    if (!user.is_active) {
      res.status(403).json({ message: 'Ваш аккаунт заблокирован администратором' });
      return;
    }

    // Сравнение пароля (исправлено на password_hash)
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      res.status(400).json({ message: 'Неверный email или пароль' });
      return;
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, municipality_id: user.municipalityid },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    await pool.query(
      `INSERT INTO ugra_core.activity_logs (user_id, action, description) VALUES ($1, $2, $3)`,
      [user.id, 'LOGIN', 'Успешный вход в систему']
    );

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        municipality_id: user.municipalityid,
      },
    });
  } catch (error) {
    console.error('Ошибка в контроллере login:', error);
    res.status(500).json({ message: 'Ошибка сервера при авторизации' });
  }
};

export const register = async (req: Request, res: Response): Promise<void> => {
  const { email, password, role, municipality_id } = req.body;

  try {
    const userExists = await pool.query('SELECT id FROM ugra_core.users WHERE email = $1', [email]);
    if (userExists.rows.length > 0) {
      res.status(400).json({ message: 'Пользователь уже существует' });
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Исправлено: вставка в столбцы password_hash и is_active
    const newUser = await pool.query(
      `INSERT INTO ugra_core.users (email, password_hash, role, municipality_id, is_active) 
       VALUES ($1, $2, $3, $4, $5) RETURNING id, email, role, municipality_id`,
      [email, passwordHash, role || 'user', municipality_id || null, true]
    );

    res.status(201).json({ message: 'Пользователь создан', user: newUser.rows[0] });
  } catch (error) {
    console.error('Ошибка при регистрации:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};
// ... импорты остаются прежними ...

// Новый метод для получения профиля
export const getMe = async (req: any, res: Response): Promise<void> => {
  try {
    // ID пользователя берется из req.user, который заполняется в middleware (auth.middleware.ts)
    const userId = req.user?.id; 

    if (!userId) {
      res.status(401).json({ message: 'Пользователь не авторизован' });
      return;
    }

    // Запрашиваем данные из схемы ugra_core
    const result = await pool.query(
      'SELECT id, email, role, municipality_id, is_active FROM ugra_core.users WHERE id = $1',
      [userId]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ message: 'Пользователь не найден' });
      return;
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Ошибка в контроллере getMe:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};