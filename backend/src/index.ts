import 'dotenv/config'; // Это загрузит ваши переменные из .env в process.env
import express from 'express';
import cors from 'cors';
import authRoutes from './auth/auth.routes';
import municipalitiesRoutes from './municipalities/municipalities.routes'; // 1. Импортируем новый файл

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true,
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// Маршруты
app.use('/api/auth', authRoutes);

// 2. Регистрируем маршрут
// Теперь все запросы к /api/municipalities будут идти в municipalitiesRoutes
app.use('/api/municipalities', municipalitiesRoutes); 

app.listen(PORT, () => {
  console.log(`🚀 Сервер запущен на ${PORT}`);
});