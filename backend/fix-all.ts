import { Pool } from 'pg';

async function fixPermissions() {
  const pool = new Pool({
    connectionString: 'postgresql://postgres@localhost:5432/ugra_fin_db',
  });

  try {
    console.log('Выполнение полного сброса и выдачи прав...');

    await pool.query(`
      -- Права на саму базу данных
      GRANT ALL PRIVILEGES ON DATABASE ugra_fin_db TO postgres;

      -- Создаем схему и делаем владельцем postgres
      CREATE SCHEMA IF NOT EXISTS ugra_core;
      ALTER SCHEMA ugra_core OWNER TO postgres;

      -- Права на использование и создание в схеме
      GRANT USAGE, CREATE ON SCHEMA ugra_core TO postgres;

      -- Права на все существующие таблицы и последовательности
      GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA ugra_core TO postgres;
      GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA ugra_core TO postgres;

      -- Права по умолчанию для всех будущих таблиц
      ALTER DEFAULT PRIVILEGES IN SCHEMA ugra_core GRANT ALL PRIVILEGES ON TABLES TO postgres;
      ALTER DEFAULT PRIVILEGES IN SCHEMA ugra_core GRANT ALL PRIVILEGES ON SEQUENCES TO postgres;
    `);

    console.log('✅ Все права успешно применены!');
  } catch (error) {
    console.error('❌ Ошибка при выдаче прав:', error);
  } finally {
    await pool.end();
    process.exit();
  }
}

fixPermissions();