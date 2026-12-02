# TASKS — Пошаговый план разработки APEX MOTORWORKS

Работа выполняется строго по шагам. После каждого крупного шага выполняются проверки (`lint`, `tsc`, `build`), обновляется `SESSION_MEMORY.md`, делается коммит и `git push` в GitHub.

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

## Шаг 2. Слой базы данных (Neon Postgres + локальный режим) и REST API
- [ ] Создать типы и Zod-схемы (`src/lib/types.ts`) и стартовые данные (`src/lib/db/seed-data.ts`)
- [ ] Написать SQL-схему Neon (`src/lib/db/schema.sql`), драйвер Neon (`src/lib/db/neon-store.ts`), локальный JSON-store (`src/lib/db/local-store.ts`) и единый репозиторий (`src/lib/db/repository.ts`)
- [ ] Добавить скрипт инициализации БД `scripts/db-init.ts` и команду `npm run db:init`
- [ ] Реализовать авторизацию админа (`src/lib/auth.ts`) с HMAC-подписанной httpOnly cookie
- [ ] Реализовать движок сопоставления вопросов с БД (`src/lib/ai/matcher.ts`) и клиент Gemini 3.1 Flash Lite / Groq (`src/lib/ai/provider.ts`)
- [ ] Реализовать все Route Handlers: `/api/content`, `/api/qa`, `/api/qa/[id]`, `/api/chat`, `/api/chat/messages`, `/api/chat/messages/[id]`, `/api/bookings`, `/api/bookings/[id]`, `/api/admin/auth`
- [ ] Проверить `lint`, `tsc --noEmit`, `build`, обновить `SESSION_MEMORY.md`, сделать коммит и `git push`

---

## Шаг 3. Визуальные ассеты и живой анимированный сайт автосервиса
- [ ] Сгенерировать 4 фотореалистичных изображения для секций сервиса в `public/images/` (`hero-bay.png`, `diagnostics.png`, `brakes-suspension.png`, `detailing-bay.png`)
- [ ] Настроить дизайн-систему, палитру и шрифты `Manrope` + `JetBrains Mono` в `src/app/layout.tsx` и `src/app/globals.css`
- [ ] Реализовать модульные компоненты сайта в `src/components/site/` (`Navbar`, `HeroSection`, `MetricsTelemetryStrip`, `ServicesBento`, `ProcessTimeline`, `WorkshopShowcase`, `ReviewsCarousel`, `BookingAndContacts`, `Footer`, `HomePageClient`)
- [ ] Подключить `src/app/page.tsx` к живому чтению контента из БД (динамический рендеринг)
- [ ] Проверить `lint`, `tsc --noEmit`, `build`, обновить `SESSION_MEMORY.md`, сделать коммит и `git push`

---

## Шаг 4. Зафиксированный AI-ассистент снизу справа
- [ ] Реализовать компонент `src/components/assistant/FloatingAssistant.tsx` (позиция `bottom-5 right-5`, анимации `motion/react`)
- [ ] Подключить хранение `sessionId` в `localStorage` и загрузку истории диалога из БД
- [ ] Реализовать индикаторы источника ответа («Из базы сервиса» / «AI-ассистент • сохранено в базу» / «изменено») и быстрые подсказки
- [ ] Реализовать inline-редактирование и удаление любого сообщения прямо в окне чата с сохранением в БД
- [ ] Встроить `FloatingAssistant` на главную страницу (`HomePageClient.tsx`)
- [ ] Проверить `lint`, `tsc --noEmit`, `build`, обновить `SESSION_MEMORY.md`, сделать коммит и `git push`

---

## Шаг 5. Админ-панель (`/admin`)
- [ ] Реализовать экран входа (`src/components/admin/AdminLoginForm.tsx`) и страницу `src/app/admin/page.tsx`
- [ ] Реализовать `AdminDashboard.tsx` со статус-бейджами активной БД (Neon / Local) и AI-провайдера (Gemini 3.1 Flash Lite / Groq)
- [ ] Реализовать вкладку «Контент сайта» (`ContentEditorTab.tsx`) — правка бренда, контактов, боксов, Hero, метрик, услуг, отзывов
- [ ] Реализовать вкладку «База знаний AI» (`QaManagerTab.tsx`) — поиск, фильтр, создание, редактирование ответов AI/админа, удаление
- [ ] Реализовать вкладку «Сообщения чатов» (`ChatMessagesTab.tsx`) — просмотр всех сообщений, редактирование и удаление
- [ ] Реализовать вкладку «Заявки» (`BookingsTab.tsx`) — смена статуса и удаление заявок
- [ ] Проверить `lint`, `tsc --noEmit`, `build`, обновить `SESSION_MEMORY.md`, сделать коммит и `git push`

---

## Шаг 6. Аудит Unslop/Taste, Playwright E2E-тесты, финальная проверка и документация
- [ ] Провести полный аудит интерфейса по чек-листам `.agents/skills/taste-skill/SKILL.md` и `.agents/skills/unslop/SKILL.md`
- [ ] Настроить `playwright.config.ts` и написать E2E-тесты `e2e/autoservice.spec.ts` (сайт, запись, KB-ответ, AI-ответ + автосохранение -> повторный ответ из БД, редактирование и удаление сообщений, админ-панель)
- [ ] Запустить полный цикл проверок: `npm.cmd run lint`, `npx.cmd tsc --noEmit`, `npm.cmd run build`, `npx.cmd playwright test`
- [ ] Написать подробный `README.md` с пошаговыми инструкциями для новичков по созданию БД в Neon и получению ключей Gemini API / Groq API
- [ ] Обновить `TASKS.md`, `SESSION_MEMORY.md`, выполнить финальный коммит и `git push`
