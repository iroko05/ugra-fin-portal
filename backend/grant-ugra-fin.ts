import { Pool } from 'pg';

async function grantPermissions() {
  // Подключаемся напрямую к ugra_fin_db
  const pool = new Pool({
    connectionString: 'postgresql://postgres@localhost:5432/ugra_fin_db',
  });

  try {
    console.log('Подключение к ugra_fin_db и выдача прав...');

    await pool.query(`
      -- Создаем схему, если её вдруг нет
      CREATE SCHEMA IF NOT EXISTS ugra_core;

      -- Делаем postgres владельцем схемы
      ALTER SCHEMA ugra_core OWNER TO postgres;

      -- Выдаем все права
      GRANT USAGE, CREATE ON SCHEMA ugra_core TO postgres;
      GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA ugra_core TO postgres;
      GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA ugra_core TO postgres;

      -- Автоматические права для будущих таблиц
      ALTER DEFAULT PRIVILEGES IN SCHEMA ugra_core GRANT ALL PRIVILEGES ON TABLES TO postgres;
      ALTER DEFAULT PRIVILEGES IN SCHEMA ugra_core GRANT ALL PRIVILEGES ON SEQUENCES TO postgres;
    `);

    console.log('✅ Права на ugra_fin_db успешно выданы!');
  } catch (error) {
    console.error('❌ Ошибка:', error);
  } finally {
    await pool.end();
    process.exit();
  }
}

grantPermissions();