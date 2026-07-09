import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

// Настройка пула подключений
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: parseInt(process.env.DB_PORT || '5432'),
});

// Автоматическое переключение на нужную схему при каждом новом подключении
pool.on('connect', (client) => {
  client.query('SET search_path TO ugra_project');
});

export default pool;