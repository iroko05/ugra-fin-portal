import 'dotenv/config'; // Загрузка переменных окружения
import express from 'express';
import cors from 'cors';

// Импорт всех необходимых роутеров
import authRoutes from './auth/auth.routes';
import municipalitiesRoutes from './municipalities/municipalities.routes';
import eventsRoutes from './events/events.routes';
import usersRoutes from './users/users.routes';
import logsRoutes from './logs/logs.routes';
import statisticsRoutes from './statistics/statistics.routes'; 
import moderatorRoutes from './moderator/moderator.routes'; // <-- 1. Импортируем роуты модератора

const app = express();
const PORT = process.env.PORT || 5000;

// Настройка CORS
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true,
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Парсинг JSON
app.use(express.json());

// --- МАРШРУТЫ (API Endpoints) ---

// Аутентификация
app.use('/api/auth', authRoutes);

// Управление муниципалитетами
app.use('/api/municipalities', municipalitiesRoutes);

// Управление мероприятиями (общие)
app.use('/api/events', eventsRoutes);

// Панель модератора (мероприятия, статистика, загрузка фото)
app.use('/api/moderator', moderatorRoutes); // <-- 2. Регистрируем префикс /api/moderator

// Управление пользователями (администрирование)
app.use('/api', usersRoutes);

// Просмотр журналов действий (аудит)
app.use('/api/logs', logsRoutes);

// Статистика и админ-панель
app.use('/api/admin', statisticsRoutes);

// Запуск сервера
app.listen(PORT, () => {
  console.log(`🚀 Сервер запущен на порту ${PORT}`);
});