import { Pool } from 'pg';
import * as dotenv from 'dotenv';

dotenv.config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function fixDatabase() {
  try {
    const client = await pool.connect();
    console.log('Подключено к базе данных для создания схемы ugra_core...');

    await client.query(`
      CREATE SCHEMA IF NOT EXISTS ugra_core;

      CREATE TABLE IF NOT EXISTS ugra_core.municipalities (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS ugra_core.event_themes (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS ugra_core.users (
          id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
          email TEXT NOT NULL UNIQUE,
          password TEXT NOT NULL,
          role TEXT NOT NULL DEFAULT 'USER',
          is_active BOOLEAN NOT NULL DEFAULT true,
          municipality_id TEXT REFERENCES ugra_core.municipalities(id) ON DELETE SET NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS ugra_core.events (
          id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
          municipality_id TEXT REFERENCES ugra_core.municipalities(id) ON DELETE RESTRICT,
          created_by TEXT REFERENCES ugra_core.users(id) ON DELETE SET NULL,
          title TEXT NOT NULL,
          description TEXT,
          theme_id TEXT REFERENCES ugra_core.event_themes(id) ON DELETE SET NULL,
          location TEXT,
          event_date TIMESTAMP,
          status TEXT NOT NULL DEFAULT 'planned',
          participants_count INT DEFAULT 0,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS ugra_core.event_photos (
          id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
          event_id TEXT REFERENCES ugra_core.events(id) ON DELETE CASCADE,
          file_url TEXT NOT NULL,
          uploaded_by TEXT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS ugra_core.activity_logs (
          id SERIAL PRIMARY KEY,
          user_id TEXT REFERENCES ugra_core.users(id) ON DELETE CASCADE,
          action VARCHAR(255) NOT NULL,
          entity_type TEXT,
          entity_id TEXT,
          description TEXT,
          created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      INSERT INTO ugra_core.municipalities (id, name) VALUES 
      ('1', 'Муниципалитет 1'),
      ('2', 'Муниципалитет 2'),
      ('3', 'Муниципалитет 3'),
      ('surgut-id-1', 'Сургут')
      ON CONFLICT (id) DO NOTHING;
    `);

    console.log('✅ Все таблицы в схеме ugra_core успешно созданы!');
    client.release();
    process.exit(0);
  } catch (err) {
    console.error('❌ Ошибка при создании таблиц:', err);
    process.exit(1);
  }
}

fixDatabase();