# TASKS — Пошаговый план разработки APEX MOTORWORKS

Работа выполняется строго по шагам. После каждого крупного шага выполняются проверки (`lint`, `tsc --noEmit`, `build`), обновляется `SESSION_MEMORY.md`, делается коммит и `git push` в GitHub.

---

## Шаг 1. Инициализация проекта, локальные скиллы, документация и первый пуш на GitHub
- [x] Создать Next.js App Router проект в отдельной папке `d:\Миша\15-00\apex-autoservice`
- [x] Установить зависимости (`@neondatabase/serverless`, `@google/genai`, `motion`, `gsap`, `@phosphor-icons/react`, `zod`, `@playwright/test`, `tsx`)
- [x] Подключить локально в `.agents/skills/` скиллы `taste-skill` (`Leonxlnx/taste-skill`) и `unslop` (`heydamir/unslop`)
- [x] Оформить `AGENTS.md`, `PRD.md`, `SPEC.md`, `TASKS.md`, `SESSION_MEMORY.md`, `.env.example`
- [x] Настроить `.gitignore` и `next.config.ts`
- [x] Проверить `lint`, `tsc --noEmit`, `build`
- [x] Создать репозиторий на GitHub и выполнить первый коммит + `git push`

---

## Шаг 2. Визуальная часть сайта автосервиса (Узбекские сумы, формат `+998`, анимации)
- [x] Сгенерировать 4 фотореалистичных изображения для секций сервиса в `public/images/` (`hero-bay.png`, `diagnostics.png`, `brakes-suspension.png`, `detailing-bay.png`)
- [x] Создать типы и валидаторы (`src/lib/types.ts`), форматтеры цен в сумах (UZS) и телефонов `+998 (XX) XXX-XX-XX` (`src/lib/format.ts`), стартовые данные Ташкента (`src/lib/seed-data.ts`)
- [x] Настроить дизайн-систему, палитру Industrial Precision и шрифты `Manrope` + `JetBrains Mono` в `src/app/layout.tsx` и `src/app/globals.css`
- [x] Реализовать модульные компоненты сайта в `src/components/site/` (`Navbar`, `HeroSection`, `MetricsTelemetryStrip`, `ServicesBento`, `ProcessTimeline`, `WorkshopShowcase`, `ReviewsSection`, `BookingAndContacts`, `Footer`, `HomePageClient`) с живыми анимациями `Motion` + `GSAP`
- [x] Подключить `src/app/page.tsx` и проверить `lint`, `tsc --noEmit`, `build`, сделать коммит и `git push`

---

## Шаг 3. База данных Neon PostgreSQL через Neon CLI (`neon.cmd`) и REST API
- [x] Авторизоваться/проверить Neon CLI (`neon.cmd`), создать проект/БД и ветку в Neon через CLI, получить `DATABASE_URL` в `.env.local`
- [x] Создать SQL-схему (`src/lib/db/schema.sql`), применить её к Neon через CLI/скрипт (`scripts/db-init.ts`) и наполнить начальными данными
- [x] Реализовать драйвер Neon (`src/lib/db/neon-store.ts`), локальный JSON-store (`src/lib/db/local-store.ts` для изолированных E2E-тестов) и единый репозиторий (`src/lib/db/repository.ts`)
- [x] Реализовать авторизацию админа (`src/lib/auth.ts`), движок поиска по базе знаний (`src/lib/ai/matcher.ts`) и клиент Gemini 3.1 Flash Lite / Groq (`src/lib/ai/provider.ts`)
- [x] Реализовать REST API маршруты: `/api/content`, `/api/qa`, `/api/qa/[id]`, `/api/chat`, `/api/chat/messages`, `/api/chat/messages/[id]`, `/api/bookings`, `/api/bookings/[id]`, `/api/admin/auth`
- [x] Подключить главную страницу и форму записи к реальной БД, проверить `lint`, `tsc --noEmit`, `build`, сделать коммит и `git push`

---

## Шаг 4. Зафиксированный AI-ассистент снизу справа
- [x] Реализовать `src/components/assistant/FloatingAssistant.tsx` (`bottom-5 right-5`, анимации `motion/react`)
- [x] Подключить хранение `sessionId` в `localStorage` и загрузку истории диалога из БД
- [x] Реализовать логику KB-First + AI Fallback (`gemini-3.1-flash-lite` / `groq`) с автоматическим сохранением новых вопросов и ответов в БД и бейджами источника («Из базы сервиса» / «AI-ассистент • сохранено в базу»)
- [x] Обеспечить защиту истории чата: в окне ассистента отключены редактирование и удаление сообщений пользователем; правка/удаление доступны только в админ-панели (`/admin`)
- [x] Встроить `FloatingAssistant` в `HomePageClient.tsx`, проверить `lint`, `tsc --noEmit`, `build`, сделать коммит и `git push`

---

## Шаг 5. Админ-панель (`/admin`)
- [x] Реализовать экран входа (`src/components/admin/AdminLoginForm.tsx`) и страницу `src/app/admin/page.tsx`
- [x] Реализовать `AdminDashboard.tsx` со статус-бейджами активной БД (Neon / Local), AI-провайдера и статуса Telegram-бота
- [x] Вкладка «Контент сайта» (`ContentEditorTab.tsx`) — правка бренда, контактов (`+998`), боксов, Hero, метрик, услуг (цены в сумах UZS), отзывов
- [x] Вкладка «База знаний AI» (`QaManagerTab.tsx`) — поиск, фильтр, создание, редактирование ответов AI/админа, удаление
- [x] Вкладка «Сообщения чатов» (`ChatMessagesTab.tsx`) — просмотр всех сообщений, редактирование и удаление
- [x] Вкладка «Заявки и обратная связь» (`BookingsTab.tsx`) — просмотр заявок с сайта и из Mini App, статус доставки в Telegram-бот, смена статуса, удаление
- [x] Проверить `lint`, `tsc --noEmit`, `build`, сделать коммит и `git push`

---

## Шаг 6. Подготовка к Telegram Mini App и отправка обратной связи в Telegram-бота
- [x] Добавить подключение `telegram-web-app.js` и клиентский провайдер/хук (`src/components/telegram/TelegramProvider.tsx`) с определением запуска внутри Telegram Mini App, настройкой темы/viewport/safe-area и автозаполнением имени/username клиента
- [x] Создать выделенный компактный маршрут/режим `/tg` (или адаптацию интерфейса под Telegram Mini App) и API проверки подписи `initData` (`POST /api/telegram/auth`) через `TELEGRAM_BOT_TOKEN`
- [x] Реализовать серверный модуль `src/lib/telegram/bot.ts`: при отправке заявки или формы обратной связи с сайта данные сохраняются в Neon БД (попадают в админку) И одновременно отправляются в того же Telegram-бота (`TELEGRAM_BOT_TOKEN` -> `TELEGRAM_ADMIN_CHAT_ID`) с фиксацией статуса доставки в БД (`telegram_sent`, `telegram_message_id`)
- [x] Проверить `lint`, `tsc --noEmit`, `build`, сделать коммит и `git push`

---

## Шаг 7. Аудит Unslop/Taste, Playwright E2E-тесты, финальная сборка и документация
- [x] Провести полный аудит интерфейса по чек-листам `.agents/skills/taste-skill/SKILL.md` и `.agents/skills/unslop/SKILL.md`
- [x] Настроить `playwright.config.ts` и написать E2E-тесты `e2e/autoservice.spec.ts` (сайт в сумах и `+998`, запись/обратная связь + статус бота, KB-ответ, AI-ответ + автосохранение -> повторный ответ из БД, отсутствие кнопок edit/delete в ассистенте, модерация сообщений и управление в админ-панели, режим `/tg` Mini App)
- [x] Запустить полный цикл проверок: `npm.cmd run lint`, `npx.cmd tsc --noEmit`, `npm.cmd run build`, `npx.cmd playwright test`
- [x] Написать подробный `README.md` с пошаговыми инструкциями для новичков: Neon CLI, Gemini/Groq API, создание бота и Mini App в `@BotFather`
- [x] Обновить `TASKS.md`, `SESSION_MEMORY.md`, выполнить финальный коммит и `git push`
