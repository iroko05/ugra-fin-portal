import 'dotenv/config';
import { Pool } from 'pg';

async function grantPermissions() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    console.log('Подключение к базе данных по DATABASE_URL...');

    await pool.query(`
      -- Права на схему ugra_core для пользователя postgres
      GRANT USAGE, CREATE ON SCHEMA ugra_core TO postgres;

      -- Права на все текущие таблицы и последовательности
      GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA ugra_core TO postgres;
      GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA ugra_core TO postgres;

      -- Автоматическая выдача прав на будущие таблицы
      ALTER DEFAULT PRIVILEGES IN SCHEMA ugra_core GRANT ALL PRIVILEGES ON TABLES TO postgres;
      ALTER DEFAULT PRIVILEGES IN SCHEMA ugra_core GRANT ALL PRIVILEGES ON SEQUENCES TO postgres;
    `);

    console.log('✅ Права на схему ugra_core успешно выданы!');
  } catch (error) {
    console.error('❌ Ошибка при выдаче прав:', error);
  } finally {
    await pool.end();
    process.exit();
  }
}

grantPermissions();