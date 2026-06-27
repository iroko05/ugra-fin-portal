-- 1. Таблица тематик мероприятий (EventThemes)
CREATE TABLE IF NOT EXISTS event_themes (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    description TEXT
);

-- 2. Таблица муниципальных образований (Municipalities)
CREATE TABLE IF NOT EXISTS municipalities (
    id SERIAL PRIMARY KEY,
    name VARCHAR(250) NOT NULL UNIQUE,
    description TEXT,
    population INTEGER DEFAULT 0,
    coordinates VARCHAR(100), -- Для хранения центра или точек
    svg_id VARCHAR(100),       -- Идентификатор для интерактивной карты
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Таблица пользователей (Users)
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('admin', 'moderator', 'user')),
    municipality_id INTEGER REFERENCES municipalities(id) ON DELETE SET NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Таблица мероприятий (Events)
CREATE TABLE IF NOT EXISTS events (
    id SERIAL PRIMARY KEY,
    municipality_id INTEGER NOT NULL REFERENCES municipalities(id) ON DELETE CASCADE,
    created_by INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    theme_id INTEGER REFERENCES event_themes(id) ON DELETE RESTRICT,
    location VARCHAR(512), -- Место проведения (адрес)
    participants_count INTEGER DEFAULT 0 CHECK (participants_count >= 0),
    status VARCHAR(50) NOT NULL CHECK (status IN ('planned', 'completed', 'cancelled')),
    event_date TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. Таблица фотоотчётов (EventPhotos)
CREATE TABLE IF NOT EXISTS event_photos (
    id SERIAL PRIMARY KEY,
    event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    file_url VARCHAR(512) NOT NULL,
    uploaded_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 6. Журнал действий (ActivityLogs) - Модуль ИБ и аудита
CREATE TABLE IF NOT EXISTS activity_logs (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL,       -- Вход, выход, создание и т.д.
    entity_type VARCHAR(100),           -- 'events', 'users'
    entity_id INTEGER,                  -- ID измененного объекта
    description TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Наполнение справочника: 22 Муниципалитета ХМАО-Югры (с заделом под SVG карту)
INSERT INTO municipalities (name, svg_id) VALUES
('Сургут', 'ugra-surgut'), ('Нижневартовск', 'ugra-nizhnevartovsk'), ('Ханты-Мансийск', 'ugra-khanty'),
('Нефтеюганск', 'ugra-nefteyugansk'), ('Когалым', 'ugra-kogalym'), ('Нягань', 'ugra-nyagan'),
('Мегион', 'ugra-megion'), ('Радужный', 'ugra-raduzhny'), ('Лангепас', 'ugra-langepas'),
('Урай', 'ugra-uray'), ('Пыть-Ях', 'ugra-pytyakh'), ('Югорск', 'ugra-yugorsk'),
('Сургутский район', 'ugra-surgut-reg'), ('Нижневартовский район', 'ugra-nizhnevartovsk-reg'),
('Нефтеюганский район', 'ugra-nefteyugansk-reg'), ('Ханты-Мансийский район', 'ugra-khanty-reg'),
('Кондинский район', 'ugra-konda-reg'), ('Октябрьский район', 'ugra-oktyabr-reg'),
('Советский район', 'ugra-sovetsky-reg'), ('Березовский район', 'ugra-berezovo-reg'),
('Белоярский район', 'ugra-beloyarsk-reg'), ('Нефтеюганский район', 'ugra-nefteyugansk-reg-2')
ON CONFLICT (name) DO NOTHING;

-- Базовые темы мероприятий по финансовой грамотности
INSERT INTO event_themes (name, description) VALUES
('Личный бюджет', 'Финансовое планирование и ведение бюджета'),
('Кибербезопасность', 'Противодействие мошенничеству и социальная инженерия'),
('Налоги и вычеты', 'Налоговая грамотность для граждан'),
('Инвестиции', 'Основы инвестирования для начинающих'),
('Цифровой рубль', 'Современные платежные технологии и банковские системы')
ON CONFLICT (name) DO NOTHING;