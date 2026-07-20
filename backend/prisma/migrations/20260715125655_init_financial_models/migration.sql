-- 1. Создаем схему, если она еще не создана
CREATE SCHEMA IF NOT EXISTS ugra_core;

-- 2. Устанавливаем путь поиска по умолчанию
SET search_path TO ugra_core, public;

-- 3. Создаем тип перечисления для ролей
DO $$ BEGIN
    CREATE TYPE "Role" AS ENUM ('USER', 'MODERATOR', 'ADMIN');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 4. Таблица Муниципалитетов
CREATE TABLE IF NOT EXISTS ugra_core.municipalities (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL
);

-- 5. Таблица Тем Мероприятий
CREATE TABLE IF NOT EXISTS ugra_core.event_themes (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL
);

-- 6. Таблица Пользователей
CREATE TABLE IF NOT EXISTS ugra_core.users (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    role "Role" NOT NULL DEFAULT 'USER',
    is_active BOOLEAN NOT NULL DEFAULT true,
    municipality_id TEXT REFERENCES ugra_core.municipalities(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 7. Основная таблица Событий (Events) — именно к ней обращается events.controller.ts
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

-- 8. Таблица Фотографий мероприятий
CREATE TABLE IF NOT EXISTS ugra_core.event_photos (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    event_id TEXT REFERENCES ugra_core.events(id) ON DELETE CASCADE,
    file_url TEXT NOT NULL,
    uploaded_by TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 9. Журнал аудита / Логи активности
CREATE TABLE IF NOT EXISTS ugra_core.activity_logs (
    id SERIAL PRIMARY KEY,
    user_id TEXT REFERENCES ugra_core.users(id) ON DELETE CASCADE,
    action VARCHAR(255) NOT NULL,
    entity_type TEXT,
    entity_id TEXT,
    description TEXT,
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 10. Счета и Транзакции
CREATE TABLE IF NOT EXISTS ugra_core.accounts (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    name TEXT NOT NULL,
    balance DECIMAL(65,30) NOT NULL DEFAULT 0,
    user_id TEXT REFERENCES ugra_core.users(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS ugra_core.transactions (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    amount DECIMAL(65,30) NOT NULL,
    description TEXT,
    type TEXT NOT NULL,
    account_id TEXT REFERENCES ugra_core.accounts(id) ON DELETE RESTRICT,
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 11. Начальные тестовые данные (для предотвращения ошибок FK при создании записей)
INSERT INTO ugra_core.municipalities (id, name) 
VALUES ('surgut-id-1', 'Сургут')
ON CONFLICT (id) DO NOTHING;

INSERT INTO ugra_core.event_themes (id, name) 
VALUES ('default-theme-1', 'Финансовая грамотность')
ON CONFLICT (id) DO NOTHING;