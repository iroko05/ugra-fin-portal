import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

// Лог для отладки (увидите в консоли, что именно отправляется)
console.log('Подключение к БД с пользователем:', process.env.DB_USER);

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD, // Убедитесь, что здесь нет пробелов в .env
  port: parseInt(process.env.DB_PORT || '5432', 10),
});

// Проверка подключения при старте
pool.on('connect', () => {
  console.log('✅ Соединение с базой данных установлено успешно');
});

pool.on('error', (err) => {
  console.error('❌ Ошибка пула БД:', err.message);
});

export default pool;