import { Router, Request, Response } from 'express';

const router = Router();

// База данных с расширенными полями для карточек
const cities = [
  { 
    id: 1, name: 'Ханты-Мансийск', events_count: 12, total_participants: 1500, 
    nearest_event: 'Форум финграмотности', nearest_date: '2026-07-20',
    description: 'Столица округа, центр культурной жизни.', location: 'Конгресс-холл',
    organizer: 'Ассоциация развития ФГ', theme: 'Финансовая безопасность',
    status: 'Активно', created_at: '2026-01-01', updated_at: '2026-07-01'
  },
  { 
    id: 2, name: 'Сургут', events_count: 8, total_participants: 2100, 
    nearest_event: 'Лекция по инвестициям', nearest_date: '2026-07-25',
    description: 'Крупнейший промышленный центр региона.', location: 'ДК Строитель',
    organizer: 'Администрация города', theme: 'Личные финансы',
    status: 'Активно', created_at: '2026-02-10', updated_at: '2026-07-02'
  },
  { 
    id: 3, name: 'Нижневартовск', events_count: 6, total_participants: 950, 
    nearest_event: 'Семинар по кредитованию', nearest_date: '2026-08-05',
    description: 'Город нефтяников.', location: 'Центральная библиотека',
    organizer: 'Банк ХМАО', theme: 'Кредитная грамотность',
    status: 'Планируется', created_at: '2026-03-05', updated_at: '2026-07-03'
  },
  { 
    id: 4, name: 'Нефтеюганск', events_count: 4, total_participants: 600, 
    nearest_event: 'Встреча с экспертом', nearest_date: '2026-08-10',
    description: 'Город с богатой историей.', location: 'Городской музей',
    organizer: 'ФинЭксперт', theme: 'Планирование бюджета',
    status: 'Активно', created_at: '2026-03-12', updated_at: '2026-07-04'
  },
  { 
    id: 5, name: 'Нягань', events_count: 3, total_participants: 400, 
    nearest_event: 'Мастер-класс', nearest_date: '2026-08-15',
    description: 'Молодой и развивающийся город.', location: 'Молодежный центр',
    organizer: 'Волонтеры ФГ', theme: 'Накопления',
    status: 'Активно', created_at: '2026-04-01', updated_at: '2026-07-01'
  },
  { 
    id: 6, name: 'Мегион', events_count: 2, total_participants: 300, 
    nearest_event: 'Вебинар', nearest_date: '2026-08-20',
    description: 'Город нефтяников и энергетиков.', location: 'Онлайн',
    organizer: 'Ассоциация развития ФГ', theme: 'Безопасность карт',
    status: 'Планируется', created_at: '2026-04-15', updated_at: '2026-07-05'
  },
  { 
    id: 7, name: 'Радужный', events_count: 2, total_participants: 250, 
    nearest_event: 'Конференция', nearest_date: '2026-08-25',
    description: 'Северный город.', location: 'КДЦ Радуга',
    organizer: 'Администрация', theme: 'Финансовые цели',
    status: 'Активно', created_at: '2026-05-01', updated_at: '2026-07-05'
  },
  { 
    id: 8, name: 'Когалым', events_count: 5, total_participants: 700, 
    nearest_event: 'Форум', nearest_date: '2026-09-01',
    description: 'Центр нефтедобычи.', location: 'СК Галактика',
    organizer: 'Нефтегазовая компания', theme: 'Корпоративные финансы',
    status: 'Активно', created_at: '2026-05-10', updated_at: '2026-07-05'
  },
  { 
    id: 9, name: 'Лангепас', events_count: 3, total_participants: 350, 
    nearest_event: 'Лекция', nearest_date: '2026-09-05',
    description: 'Город, где живут люди.', location: 'ДК Лангепас',
    organizer: 'Центр занятости', theme: 'Налоги',
    status: 'Планируется', created_at: '2026-05-15', updated_at: '2026-07-05'
  },
  { 
    id: 10, name: 'Урай', events_count: 2, total_participants: 200, 
    nearest_event: 'Воркшоп', nearest_date: '2026-09-10',
    description: 'Первый нефтяной город.', location: 'Городской парк',
    organizer: 'Ассоциация ФГ', theme: 'Ипотека',
    status: 'Активно', created_at: '2026-06-01', updated_at: '2026-07-05'
  },
  { 
    id: 11, name: 'Пыть-Ях', events_count: 3, total_participants: 450, 
    nearest_event: 'Семинар', nearest_date: '2026-09-15',
    description: 'Транспортный узел.', location: 'Библиотека',
    organizer: 'Администрация', theme: 'Пенсионное планирование',
    status: 'Активно', created_at: '2026-06-10', updated_at: '2026-07-05'
  },
  { 
    id: 12, name: 'Югорск', events_count: 4, total_participants: 500, 
    nearest_event: 'Круглый стол', nearest_date: '2026-09-20',
    description: 'Город газовиков.', location: 'Центр культуры',
    organizer: 'Газпром', theme: 'Инвестиции',
    status: 'Планируется', created_at: '2026-06-20', updated_at: '2026-07-05'
  },
  { 
    id: 13, name: 'Белоярский', events_count: 2, total_participants: 150, 
    nearest_event: 'Акция', nearest_date: '2026-09-25',
    description: 'Северный форпост.', location: 'Площадь',
    organizer: 'Мэрия', theme: 'Семейный бюджет',
    status: 'Активно', created_at: '2026-07-01', updated_at: '2026-07-05'
  }
];

// Получить список всех городов (для главной страницы)
router.get('/', (req: Request, res: Response) => {
  res.json(cities);
});

// Получить детальную информацию об одном городе (для страницы подробностей)
router.get('/:id', (req: Request, res: Response) => {
  const city = cities.find(c => c.id === parseInt(req.params.id));
  if (!city) {
    return res.status(404).json({ message: 'Муниципалитет не найден' });
  }
  res.json(city);
});

export default router;