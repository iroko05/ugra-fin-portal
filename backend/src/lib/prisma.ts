import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const connectionString = 
  process.env.DATABASE_URL || 
  "postgresql://postgres@localhost:5432/ugra_fin_db?schema=ugra_core";

// Создаем чистый пул соединений без конфликтных options
const pool = new Pool({ connectionString });

// Создаем обязательный для Prisma 7 адаптер
const adapter = new PrismaPg(pool);

// Инициализируем клиент с передачей адаптера
export const prisma = new PrismaClient({ 
  adapter,
  log: ['query', 'info', 'warn', 'error'],
});