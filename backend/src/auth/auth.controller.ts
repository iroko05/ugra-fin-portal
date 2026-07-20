import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../config/db';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_key';

// --- Вспомогательная функция для логирования ---
const logAction = async (userId: string, action: string, description: string) => {
  try {
    await pool.query(
      `INSERT INTO ugra_core.activity_logs (user_id, action, description) VALUES ($1, $2, $3)`,
      [userId, action, description]
    );
  } catch (err) {
    console.error('Ошибка при записи лога:', err);
  }
};

// --- Контроллер Логина ---
export const login = async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body;
  console.log('DEBUG: Попытка входа для:', email);

  try {
    const result = await pool.query('SELECT * FROM ugra_core.users WHERE email = $1', [email]);
    
    if (result.rows.length === 0) {
      console.log('DEBUG: Пользователь с email', email, 'не найден в БД');
      res.status(400).json({ message: 'Неверный email или пароль' });
      return;
    }

    const user = result.rows[0];
    console.log('DEBUG: Пользователь найден, ID:', user.id);

    if (!user.is_active) {
      console.log('DEBUG: Аккаунт заблокирован');
      res.status(403).json({ message: 'Ваш аккаунт заблокирован' });
      return;
    }

    // ИСПРАВЛЕНО: обращаемся к колоноке user.password вместо user.password_hash
    console.log('DEBUG: Пароль из базы (hash):', user.password);
    
    const isMatch = await bcrypt.compare(password, user.password);
    
    if (!isMatch) {
      console.log('DEBUG: Пароль не подошел (bcrypt.compare вернул false)');
      res.status(400).json({ message: 'Неверный email или пароль' });
      return;
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, municipality_id: user.municipality_id },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Записываем лог входа
    await logAction(user.id, 'LOGIN', 'Успешный вход в систему');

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
    console.error('Ошибка в login:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

// --- Контроллер Регистрации ---
export const register = async (req: any, res: Response): Promise<void> => {
  const { email, password, role, municipality_id } = req.body;
  const adminId = req.user?.id;

  try {
    const userExists = await pool.query('SELECT id FROM ugra_core.users WHERE email = $1', [email]);
    if (userExists.rows.length > 0) {
      res.status(400).json({ message: 'Пользователь уже существует' });
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // ИСПРАВЛЕНО: заменено password_hash на password в SQL-запросе
    const newUser = await pool.query(
      `INSERT INTO ugra_core.users (email, password, role, municipality_id, is_active) 
        VALUES ($1, $2, $3, $4, $5) RETURNING id, email, role, municipality_id`,
      [email, passwordHash, role || 'USER', municipality_id || null, true]
    );

    if (adminId) {
      await logAction(adminId, 'CREATE_USER', `Создан пользователь: ${email} с ролью ${role}`);
    }

    res.status(201).json({ message: 'Пользователь создан', user: newUser.rows[0] });
  } catch (error) {
    console.error('Ошибка при регистрации:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

// --- Контроллер получения профиля ---
export const getMe = async (req: any, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id; 

    if (!userId) {
      res.status(401).json({ message: 'Не авторизован' });
      return;
    }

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
    console.error('Ошибка в getMe:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};