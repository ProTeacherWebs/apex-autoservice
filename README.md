# APEX MOTORWORKS — Автосервис с AI-ассистентом, админ-панелью и Telegram Mini App

Платформа современного автосервиса в Ташкенте (Узбекистан):
- **Цены и сметы:** в Узбекских сумах (`UZS / сум`).
- **Телефоны:** узбекский стандарт `+998 (XX) XXX-XX-XX`.
- **Публичный сайт (`/`):** фоновое видео в Hero (создано с помощью Remotion + FFmpeg), живые анимации `Motion` и `GSAP`, каталог услуг с фильтрацией, онлайн-запись.
- **Зафиксированный AI-ассистент (снизу справа):** сначала ищет ответ в базе знаний админки (`Neon PostgreSQL`), при отсутствии — обращается к **Google Gemini 3.1 Flash Lite** или **Groq**, отвечает клиенту и автоматически сохраняет пару «вопрос + ответ» в БД.
- **Админ-панель (`/admin`):** управление контентом сайта, базой вопросов-ответов AI, модерация (редактирование и удаление) сообщений чата, обработка заявок.
- **Telegram Mini App (`/tg`) и Bot API:** адаптивная версия для запуска внутри Telegram-бота; заявки с сайта и из Mini App сохраняются в Neon и одновременно приходят в этого же Telegram-бота.

---

## Подключённые локальные скиллы (`.agents/skills/`)
- `frontend-atlas` (`flash-hero/GOATED-UI-SKILL`)
- `taste-skill` (`Leonxlnx/taste-skill`)
- `unslop` (`heydamir/unslop`)
- `remotion` (`remotion-dev/skills`)
- `hyperframes` (`heygen-com/hyperframes`)

---

## Быстрый старт

```powershell
# 1. Установка зависимостей
npm.cmd install

# 2. Создание .env.local из шаблона
Copy-Item .env.example .env.local

# 3. Инициализация таблиц в Neon PostgreSQL
npm.cmd run db:init

# 4. Запуск в режиме разработки
npm.cmd run dev
```

### Полезные команды
- `npm.cmd run lint` — проверка ESLint
- `npx.cmd tsc --noEmit` — проверка типов TypeScript
- `npm.cmd run build` — production-сборка Next.js
- `npm.cmd run db:init` — создание таблиц и начальных данных в Neon Postgres
- `npx.cmd playwright test` — сквозное E2E-тестирование (в изолированном локальном режиме `STORAGE_MODE=local`, без изменения рабочей БД Neon)

---

## Пошаговые инструкции по настройке внешних сервисов

### 1. База данных Neon PostgreSQL
1. Откройте [console.neon.tech](https://console.neon.tech) и войдите в свой аккаунт.
2. Нажмите **New Project**, выберите имя (например, `autoservice15`) и ближайший регион (например, `AWS Europe (Frankfurt)`).
3. Внутри проекта откройте вкладку **Dashboard** или **Connection Details** → выберите режим **Pooled connection** → скопируйте строку подключения (`postgresql://...`).
4. Вставьте строку в `.env.local` в переменную `DATABASE_URL=...`.
5. Выполните `npm.cmd run db:init` — таблицы `site_content`, `qa_entries`, `chat_messages`, `bookings` создадутся и заполнятся автоматически.

*(Либо через Neon CLI: `neon.cmd login`, далее `neon.cmd connection-string --project-id <ID> --pooled`).*

---

### 2. Google Gemini API (`gemini-3.1-flash-lite`)
1. Перейдите в Google AI Studio: [aistudio.google.com/apikey](https://aistudio.google.com/apikey) и войдите через Google-аккаунт.
2. Нажмите синюю кнопку **Create API key** в правом верхнем углу.
3. Выберите существующий проект Google Cloud или нажмите **Create API key in new project**.
4. Скопируйте полученный ключ (начинается с `AIza...`).
5. Откройте `.env.local` и пропишите:
   ```env
   AI_PROVIDER=gemini
   GEMINI_API_KEY=ваш_ключ_здесь
   GEMINI_MODEL=gemini-3.1-flash-lite
   ```

---

### 3. Альтернативный AI-провайдер: Groq API
1. Откройте [console.groq.com/keys](https://console.groq.com/keys) и войдите в аккаунт.
2. Нажмите **Create API Key**.
3. Введите понятное название (например, `apex-autoservice`) и нажмите **Submit**.
4. Скопируйте ключ (начинается с `gsk_...`) — он показывается один раз.
5. В `.env.local` задайте:
   ```env
   AI_PROVIDER=groq
   GROQ_API_KEY=ваш_ключ_здесь
   GROQ_MODEL=llama-3.3-70b-versatile
   ```

---

### 4. Telegram-бот и Telegram Mini App (`/tg`)
Один и тот же бот используется и для Mini App, и для приёма заявок обратной связи с сайта:
1. В Telegram откройте официального бота `@BotFather` и нажмите **Запустить** (`/start`).
2. Отправьте команду `/newbot`.
3. Введите отображаемое имя бота (например, `APEX MOTORWORKS`) и затем `username` с окончанием на `bot` (например, `apex_motorworks_uz_bot`).
4. Скопируйте токен бота (`123456789:AAH...`) и запишите его в `.env.local` в `TELEGRAM_BOT_TOKEN=`.
5. Узнайте свой `Chat ID` для приёма заявок:
   - Откройте бота `@userinfobot`, отправьте `/start` и скопируйте число из поля `Id` — вставьте в `TELEGRAM_ADMIN_CHAT_ID=`.
   - Обязательно откройте своего созданного бота и нажмите **Запустить** (`/start`), чтобы бот имел право писать вам сообщения.
6. Подключите кнопку запуска Mini App (после деплоя сайта на HTTPS-домен):
   - В `@BotFather` отправьте `/mybots` → выберите своего бота → **Bot Settings** → **Menu Button** → **Configure menu button**.
   - Укажите URL вида `https://ваш-домен.vercel.app/tg` и текст кнопки (например, `Открыть сервис`).
   - В `.env.local` пропишите `TELEGRAM_MINI_APP_URL=https://ваш-домен.vercel.app`.

---

## Админ-панель (`/admin`)
- Прямой URL: `/admin` (ссылок на админку на публичном сайте нет).
- Пароль задаётся переменной `ADMIN_PASSWORD` в `.env.local` (по умолчанию в локальной конфигурации: `admin123` — обязательно смените перед публикацией).
