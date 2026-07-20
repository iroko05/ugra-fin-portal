import { Router } from 'express';
import { prisma } from '../lib/prisma'; // Укажите верный относительный путь к вашему файлу prisma.ts
import bcrypt from 'bcrypt';

const router = Router();

// Заглушка, чтобы сервер запустился
router.get('/', (req, res) => res.json({ message: 'Users route works' }));

// 1. Получить список всех пользователей
router.get('/admin/users', async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, email: true, role: true, is_active: true }
    });
    res.json(users);
  } catch (error) {
    console.error('Ошибка получения пользователей:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// 2. Создать пользователя (администратором)
router.post('/admin/users', async (req, res) => {
  try {
    const { email, password, role } = req.body;
    
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(400).json({ message: 'Пользователь уже существует' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        role: role || 'USER',
        is_active: true
      }
    });

    res.status(201).json(newUser);
  } catch (error) {
    console.error('Ошибка создания пользователя:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// 3. Изменить роль пользователя
router.patch('/admin/users/:id/role', async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    const updated = await prisma.user.update({
      where: { id },
      data: { role }
    });

    res.json(updated);
  } catch (error) {
    console.error('Ошибка смены роли:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

export default router;