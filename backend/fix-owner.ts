import 'dotenv/config';
import { Pool } from 'pg';

async function fixOwnership() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    console.log('Изменение владельца схемы и объектов на postgres...');
    
    // 1. Делаем postgres владельцем самой схемы
    await pool.query(`ALTER SCHEMA ugra_core OWNER TO postgres;`);
    
    // 2. Делаем postgres владельцем всех существующих таблиц
    await pool.query(`
      DO $$ 
      DECLARE 
          r RECORD;
      BEGIN
          FOR r IN SELECT tablename FROM pg_tables WHERE schemaname = 'ugra_core' LOOP
              EXECUTE 'ALTER TABLE ugra_core.' || quote_ident(r.tablename) || ' OWNER TO postgres;';
          END LOOP;
      END $$;
    `);

    // 3. Делаем postgres владельцем всех последовательностей (секвенсов)
    await pool.query(`
      DO $$ 
      DECLARE 
          r RECORD;
      BEGIN
          FOR r IN SELECT sequence_name FROM information_schema.sequences WHERE sequence_schema = 'ugra_core' LOOP
              EXECUTE 'ALTER SEQUENCE ugra_core.' || quote_ident(r.sequence_name) || ' OWNER TO postgres;';
          END LOOP;
      END $$;
    `);

    console.log('✅ Владелец схемы ugra_core успешно изменен на postgres!');
  } catch (error) {
    console.error('❌ Ошибка при изменении владельца:', error);
  } finally {
    await pool.end();
    process.exit();
  }
}

fixOwnership();