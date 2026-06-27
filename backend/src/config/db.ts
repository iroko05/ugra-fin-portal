import { Pool } from 'pg';

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'ugra_fin_db',
  password: 'твой_пароль_от_pgadmin',
  port: 5432,
  options: '-c search_path=ugra_core', 
});

export default pool;