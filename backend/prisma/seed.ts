import 'dotenv/config'
import { Pool } from 'pg'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@prisma/client'
import * as bcrypt from 'bcrypt'

const connectionString = process.env.DATABASE_URL
console.log('Текущий DATABASE_URL:', connectionString)

const pool = new Pool({ 
  connectionString,
  options: '-c search_path=ugra_core'
})

const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

async function main() {
  console.log('Начало посева данных...')

  for (let i = 1; i <= 5; i++) {
    await prisma.municipality.upsert({
      where: { id: `muni-${i}` },
      update: {},
      create: {
        id: `muni-${i}`,
        name: `Муниципалитет ${i}`,
      },
    })
  }
  console.log('Муниципалитеты успешно созданы!')

  // Хэшируем отдельные пароли для администратора и модератора
  const hashedAdminPassword = await bcrypt.hash('admin_password_123', 10)
  const hashedModPassword = await bcrypt.hash('moderator_password_123', 10)

  // Создаем администратора
  await prisma.user.upsert({
    where: { email: 'admin@ugra-fin.ru' },
    update: {
      password: hashedAdminPassword,
    },
    create: {
      email: 'admin@ugra-fin.ru',
      password: hashedAdminPassword,
      role: 'ADMIN',
      is_active: true,
      municipalityId: 'muni-1',
    },
  })

  // Создаем модератора с его собственным паролем
  await prisma.user.upsert({
    where: { email: 'moderator@ugra-fin.ru' },
    update: {
      password: hashedModPassword,
    },
    create: {
      email: 'moderator@ugra-fin.ru',
      password: hashedModPassword,
      role: 'MODERATOR',
      is_active: true,
      municipalityId: 'muni-1',
    },
  })

  console.log('Администратор и модератор успешно созданы с захешированными паролями!')
}

main()
  .catch((e) => {
    console.error('Ошибка при сидинге:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
    await pool.end()
  })