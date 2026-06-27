  import dotenv from 'dotenv';
  import express from 'express';
  import cors from 'cors';
  import path from 'path';

  // Модуль ИБ / Инициализация: Загружаем переменные окружения ДО импорта модулей бэкенда и БД!
  dotenv.config();

  // Теперь импортируем пул и роуты — они гарантированно увидят все переменные из .env
  import pool from './config/db';
  import authRoutes from './auth/auth.routes';
  import municipalityRoutes from './municipalities/municipalities.routes';
  import eventRoutes from './events/events.routes'; // Исправлено обратно на events.routes

  const app = express();
  const PORT = process.env.PORT || 5000;

  // Global Middleware
  app.use(cors());
  app.use(express.json());

  // Модуль ИБ: Делаем папку uploads статической и безопасной для раздачи изображений фронтенду
  app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

  // Подключение маршрутов API (строго по ТЗ проекта)
  app.use('/api/auth', authRoutes);
  app.use('/api/municipalities', municipalityRoutes);
  app.use('/api/events', eventRoutes);

  // Тестовый эндпоинт для проверки статуса системы и подключения к БД
  app.get('/api/health', async (req, res) => {
    try {
      const dbTest = await pool.query('SELECT NOW()');
      res.json({
        status: 'OK',
        message: 'Финансовый портал ХМАО функционирует в штатном режиме',
        db_time: dbTest.rows[0].now
      });
    } catch (error) {
      console.error('Health check error:', error);
      res.status(500).json({ status: 'ERROR', message: 'Ошибка базы данных' });
    }
  });

  // Запуск сервера Express
  app.listen(PORT, () => {
    console.log(`🚀 Сервер бэкенда успешно запущен на порту ${PORT}`);
  });