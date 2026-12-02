# SPEC — Техническая спецификация APEX MOTORWORKS

## 1. Технологический стек
- **Фреймворк:** Next.js 16 (App Router, React 19, TypeScript)
- **Стилизация:** Tailwind CSS v4 (`@tailwindcss/turbopack`)
- **Анимации:** `motion` (`motion/react`) + `gsap` (`ScrollTrigger`)
- **Иконки:** `@phosphor-icons/react`
- **Шрифты:** `Manrope` + `JetBrains Mono` (`next/font/google`, subsets `latin`, `cyrillic`)
- **База данных:** Neon Serverless PostgreSQL (`@neondatabase/serverless`), управление проектом и схемой через **Neon CLI (`neon.cmd`)**. Локальный JSON-store используется исключительно как резервный режим для изолированных E2E-тестов (`STORAGE_MODE=local`).
- **AI-провайдеры:**
  - `gemini-3.1-flash-lite` (`@google/genai`)
  - `llama-3.3-70b-versatile` (Groq REST API)
- **Telegram:** Telegram WebApp SDK (`telegram-web-app.js`) для Mini App (`/tg`) + Telegram Bot API (`sendMessage`) для отправки заявок и обратной связи с сайта в того же бота.
- **Тестирование:** `@playwright/test`, ESLint, `tsc --noEmit`, `next build`.

## 2. Локализация форматов (Узбекистан)
- **Валюта:** Узбекский сум (`UZS`). В данных хранится целочисленное значение `priceFromUzs: number`, в UI форматируется детерминированно: `680 000 сум`.
- **Телефоны:** Единый стандарт `+998 (XX) XXX-XX-XX` (9 цифр после кода страны `+998`), автоформатирование при вводе и строгая Zod-валидация на клиенте и сервере.

## 3. Схема базы данных (Neon PostgreSQL)

```sql
CREATE TABLE IF NOT EXISTS site_content (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS qa_entries (
  id TEXT PRIMARY KEY,
  question TEXT NOT NULL,
  normalized_question TEXT NOT NULL,
  keywords TEXT[] NOT NULL DEFAULT '{}',
  answer TEXT NOT NULL,
  source TEXT NOT NULL CHECK (source IN ('admin', 'ai')),
  hits INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_qa_normalized_question ON qa_entries (normalized_question);

CREATE TABLE IF NOT EXISTS chat_messages (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content TEXT NOT NULL,
  source TEXT NOT NULL CHECK (source IN ('user', 'kb', 'ai', 'admin_edited')),
  qa_entry_id TEXT NULL,
  edited BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_chat_messages_session ON chat_messages (session_id, created_at);

CREATE TABLE IF NOT EXISTS bookings (
  id TEXT PRIMARY KEY,
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  car_model TEXT NOT NULL,
  service_title TEXT NOT NULL,
  preferred_date TEXT NOT NULL,
  comment TEXT NOT NULL DEFAULT '',
  source TEXT NOT NULL CHECK (source IN ('web', 'telegram_mini_app')) DEFAULT 'web',
  telegram_sent BOOLEAN NOT NULL DEFAULT FALSE,
  telegram_message_id TEXT NULL,
  telegram_error TEXT NULL,
  status TEXT NOT NULL CHECK (status IN ('new', 'confirmed', 'done', 'cancelled')) DEFAULT 'new',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

## 4. Интеграция с Telegram Mini App и Bot API
- При `POST /api/bookings` (заявка/обратная связь с сайта или из Mini App):
  1. Данные валидируются (включая номер `+998`) и записываются в таблицу `bookings` в Neon DB (сразу видны в `/admin`).
  2. Если заданы `TELEGRAM_BOT_TOKEN` и `TELEGRAM_ADMIN_CHAT_ID`, сервер вызывает `https://api.telegram.org/bot<TOKEN>/sendMessage` и отправляет структурированную карточку заявки (источник: Сайт / Telegram Mini App, имя, телефон `+998`, авто, услуга, дата, комментарий) в того же бота.
  3. Результат отправки (`telegram_sent`, `telegram_message_id` или текст ошибки) сохраняется в запись `bookings` и отображается в админ-панели.
- Маршрут `/tg` оптимизирован под WebView Telegram Mini App (safe-area, `tg.ready()`, `tg.expand()`, чтение `initDataUnsafe.user`, серверная проверка подписи `POST /api/telegram/auth`).

## 5. Дизайн-система («Industrial Precision»)
- Палитра: тёмная основа `#0C0E12`, карточки `#14171E`, светлые контрастные блоки `#F3F4F6` / `#FFFFFF`, единый акцент `#E84A27` (Signal Vermilion).
- Типографика: `Manrope` (интерфейс и заголовки) + `JetBrains Mono` (цифры, цены в сумах, телеметрия).
- Иконки: только `@phosphor-icons/react`, ноль эмодзи, ноль AI-градиентов и свечений.
