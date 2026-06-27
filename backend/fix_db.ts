// fix_db.ts
import { Pool } from 'pg';

// Используй те же настройки, что и в твоем основном файле подключения
const pool = new Pool({
  user: 'postgres', 
  host: 'localhost',
  database: 'ugra_fin_db',
  password: '12345', // Впиши пароль, который ты задавал при установке Postgres
  port: 5432,
});

async function fixData() {
    try {
        const query = "UPDATE municipalities SET name = 'Сургут' WHERE id = 1";
        await pool.query(query);
        console.log('Название успешно обновлено на "Сургут"!');
    } catch (err) {
        console.error('Ошибка при выполнении запроса:', err);
    } finally {
        await pool.end(); // Закрываем соединение
        process.exit();
    }
}

fixData();