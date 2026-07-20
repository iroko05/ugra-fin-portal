import { Pool } from 'pg';

async function grantAll() {
  // Подключаемся к системной базе postgres, чтобы дать права на саму ugra_fin_db
  const pool = new Pool({
    connectionString: 'postgresql://postgres@localhost:5432/postgres',
  });

  try {
    console.log('Выдача прав на базу данных и схему...');

    // 1. Разрешаем пользователю postgres подключаться к ugra_fin_db
    await pool.query(`GRANT CONNECT ON DATABASE ugra_fin_db TO postgres;`);
    await pool.query(`ALTER DATABASE ugra_fin_db OWNER TO postgres;`);

    // Переподключаемся к самой ugra_fin_db для настройки схемы
    await pool.end();

    const targetPool = new Pool({
      connectionString: 'postgresql://postgres@localhost:5432/ugra_fin_db',
    });

    // 2. Настраиваем права на схему ugra_core и её таблицы
    await targetPool.query(`
      CREATE SCHEMA IF NOT EXISTS ugra_core;
      ALTER SCHEMA ugra_core OWNER TO postgres;

      GRANT USAGE, CREATE ON SCHEMA ugra_core TO postgres;
      GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA ugra_core TO postgres;
      GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA ugra_core TO postgres;

      ALTER DEFAULT PRIVILEGES IN SCHEMA ugra_core GRANT ALL PRIVILEGES ON TABLES TO postgres;
      ALTER DEFAULT PRIVILEGES IN SCHEMA ugra_core GRANT ALL PRIVILEGES ON SEQUENCES TO postgres;
    `);

    await targetPool.end();
    console.log('✅ Права успешно выданы!');
  } catch (error) {
    console.error('❌ Ошибка:', error);
  } finally {
    process.exit();
  }
}

grantAll();