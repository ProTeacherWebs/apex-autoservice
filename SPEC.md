# SPEC — Техническая спецификация APEX MOTORWORKS

## 1. Технологический стек
- **Фреймворк:** Next.js 16 (App Router, React 19, TypeScript)
- **Стилизация:** Tailwind CSS v4 (`@tailwindcss/turbopack`)
- **Анимации:** `motion` (`motion/react`) + `gsap` (`ScrollTrigger`)
- **Иконки:** `@phosphor-icons/react` (единое семейство, единый `strokeWidth` / `weight`)
- **Шрифты:** `Manrope` (основной и заголовки) + `JetBrains Mono` (цифры, телеметрия, технические бейджи) через `next/font/google`
- **База данных:** Neon Serverless PostgreSQL (`@neondatabase/serverless`) + автоматический локальный JSON-режим (`.local-data/db.json`) для локальной разработки и E2E-тестов при отсутствии `DATABASE_URL` или при `STORAGE_MODE=local`
- **AI-провайдеры:**
  - Google Gemini: `@google/genai`, модель `gemini-3.1-flash-lite` (по умолчанию при наличии `GEMINI_API_KEY`)
  - Groq: REST API `https://api.groq.com/openai/v1/chat/completions`, модель `llama-3.3-70b-versatile` (при `AI_PROVIDER=groq` или наличии `GROQ_API_KEY`)
  - Интеллектуальный локальный fallback-ответчик для режима без внешних ключей (для оффлайн-разработки и изолированных E2E-тестов)
- **Валидация:** `zod`
- **Тестирование:** `@playwright/test`

## 2. Дизайн-система («Industrial Precision»)
- **Палитра:**
  - Базовый тёмный фон: `#0C0E12`
  - Поверхность второго уровня: `#14171E`
  - Тонкие границы (hairlines): `rgba(255, 255, 255, 0.09)`
  - Контрастные светлые секции: `#F3F4F6` / `#FFFFFF`, основной текст `#0F1218`, вторичный `#4B5563`
  - Единый акцент: `#E84A27` (Signal Vermilion), hover `#CF3E1E`
- **Геометрия:** карточки `rounded-xl` (12px), кнопки и инпуты `rounded-lg` (8px), сетка отступов кратна 4px.
- **Правила Unslop / Taste:**
  - Никаких эмодзи в UI-разметке, никаких градиентных кнопок/текстов/подсветок.
  - Максимум 2–3 eyebrow-лейбла на всей странице (никогда в соседних секциях подряд).
  - Без split-заголовков и повторяющихся подряд макетов секций.
  - Заголовки без точек в конце, без восклицательных знаков и маркетинговых клише.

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
  status TEXT NOT NULL CHECK (status IN ('new', 'confirmed', 'done', 'cancelled')) DEFAULT 'new',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

## 4. Алгоритм поиска в базе знаний и интеграции с AI
1. `normalizeQuestion(text)` переводит текст в нижний регистр, заменяет `ё` на `е`, убирает знаки препинания и лишние пробелы.
2. `extractTokens(text)` выделяет значимые слова (`length >= 2`), отсеивая общие стоп-слова и шаблонные вопросительные слова (`сколько`, `стоит`, `цена`, `можно`, `нужно`, `подскажите`, `здравствуйте` и т.п.), чтобы не возникало ложных совпадений между разными услугами.
3. Совпадение засчитывается при точном совпадении `normalized_question`, либо при совпадении ключевых слов/основ (стемминг до 4–5 символов для слов от 5 букв) со score >= 0.55 и минимум 1 общим доменным токеном.
4. При промахе (miss): формируется системный промпт на основе актуального `site_content`, вызывается `gemini-3.1-flash-lite` или `groq`, ответ сохраняется в `qa_entries` с `source = 'ai'` и возвращается в чат.

## 5. REST API Контракты
- `GET /api/content` — получить актуальный контент сайта.
- `PUT /api/content` — обновить контент сайта (требует авторизации админа).
- `GET /api/qa?q=&source=` — список записей базы знаний с фильтрацией.
- `POST /api/qa` — добавить запись (админ).
- `PATCH /api/qa/[id]` — редактировать вопрос/ответ/источник (админ).
- `DELETE /api/qa/[id]` — удалить запись (админ).
- `POST /api/chat` — отправка вопроса в чат (`{ sessionId, question }`).
- `GET /api/chat/messages?sessionId=` / `?all=1` — история сообщений сессии или все сообщения (для админа).
- `PATCH /api/chat/messages/[id]` — редактирование сообщения (`{ content, sessionId? }`; доступно владельцу сессии или админу).
- `DELETE /api/chat/messages/[id]?sessionId=` — удаление сообщения (доступно владельцу сессии или админу).
- `GET /api/bookings` (админ), `POST /api/bookings` (публичная запись), `PATCH /api/bookings/[id]` (админ), `DELETE /api/bookings/[id]` (админ).
- `GET /api/admin/auth`, `POST /api/admin/auth`, `DELETE /api/admin/auth` — проверка статуса, вход и выход через HMAC-SHA256 `httpOnly` cookie.
