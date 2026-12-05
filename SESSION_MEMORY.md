# SESSION MEMORY — APEX MOTORWORKS

Этот файл хранит ключевой контекст проекта (архитектуру, принятые решения, контракты, результаты проверок и ссылки) для сохранения памяти при длинной работе (порог ~200k токенов / команда `/compact`).

## Текущий прогресс
- **Активный этап:** Проект полностью завершён (все 7 шагов из `TASKS.md` выполнены и проверены).
- **Папка проекта:** `d:\Миша\15-00\apex-autoservice`
- **GitHub репозиторий:** https://github.com/ProTeacherWebs/apex-autoservice (ветка `master`)
- **Neon PostgreSQL (через Neon CLI):** аккаунт `proteachersweb` (`proteachersweb@gmail.com`), организация `justFront` (`org-odd-sky-64642269`), проект `autoservice15` (`dry-breeze-61230149`, `aws-eu-central-1`, PostgreSQL 18). Таблицы проинициализированы через `npm.cmd run db:init`; строка подключения в `.env.local` (в `.gitignore`).

## Среда и важные особенности
- ОС: Windows, PowerShell 5.1. Для npm/npx использовать `npm.cmd` / `npx.cmd`.
- Neon CLI установлен глобально (`neon.cmd` v8.8.0), но при проверке `neon.cmd me` токен сессии истёк (`invalid_grant`). Перед Шагом 3 нужно обновить авторизацию: `neon.cmd login --profile DEFAULT` (или передать API-ключ `NEON_API_KEY`).
- Node.js: v24.20.0, Next.js: 16.4.6, React: 19.3.0, Tailwind CSS: v4.

## Локализация и форматы (требования заказчика)
- Все цены: только в Узбекских сумах (`priceFromUzs: number`, форматер `formatUzs` -> `680 000 сум`).
- Все номера телефонов: только формат Узбекистана `+998 (XX) XXX-XX-XX` (`formatUzPhoneInput`, `isValidUzPhone`).
- Порядок шагов в `TASKS.md` перестроен: после визуальной части (Шаг 2) идёт БД Neon через CLI (Шаг 3) -> AI-ассистент (Шаг 4) -> Админка (Шаг 5) -> Telegram Mini App + отправка обратной связи в того же Telegram-бота (Шаг 6) -> Аудит и E2E (Шаг 7).

## Что создано и обновлено на Шаге 2 (+ редизайн по GOATED-UI-SKILL / frontend-atlas)
- Изображения: `public/images/hero-bay.png`, `diagnostics.png`, `brakes-suspension.png`, `detailing-bay.png`.
- Локальные скиллы в `.agents/skills/`: `frontend-atlas` (`flash-hero/GOATED-UI-SKILL`), `taste-skill`, `unslop`, `remotion`, `hyperframes`.
- Логика/форматеры/токены: `src/lib/format.ts`, `src/lib/types.ts`, `src/lib/seed-data.ts`, `src/lib/motion.ts`.
- UI-примитивы по `frontend-atlas`: `src/components/ui/MaskReveal.tsx`, `src/components/ui/MagneticButton.tsx`.
- Фоновое видео Hero: сгенерировано через Remotion (`video/src/HeroBackground.tsx`, 360 кадров / 12 с / 30 fps) и оптимизировано через FFmpeg (`video/scripts/optimize-ffmpeg.mjs`, `ffmpeg-static`) в `public/videos/hero-bg.mp4` (1.31 МБ, 1280x720, H.264, `yuv420p`, `+faststart`) + `public/videos/hero-poster.jpg`.
- Дизайн-система (`src/app/globals.css`, `src/app/layout.tsx`): OKLCH + Utopia fluid `clamp()`, нативный CSS `animation-timeline: scroll()` прогресс-бар, палитра `#090A0D` / `#EFF1F4` / `#F04A1D`, шрифты `Manrope` + `JetBrains Mono`.
- Секции сайта (без слова «Админка» и без ссылки `/admin` на публичной странице): `Navbar.tsx` (hide-on-scroll), `HeroSection.tsx` (видео-сцена + 8-постовая телеметрия), `BrandMarquee.tsx`, `ServicesBento.tsx` (светлый индекс услуг в сумах + sticky превью), `MetricsTelemetryStrip.tsx` (GSAP ScrollTrigger счётчики), `ProcessTimeline.tsx` (sticky stacked cards), `WorkshopShowcase.tsx` (светлая расширяемая галерея цеха), `ReviewsSection.tsx` (асимметричный сплит), `BookingAndContacts.tsx` (форма `+998`), `Footer.tsx` (giant wordmark), `HomePageClient.tsx`.
- Проверки после редизайна: `npm.cmd run lint`, `npx.cmd tsc --noEmit`, `npm.cmd run build` — все прошли без ошибок.

## Что создано на Шаге 3 (Neon DB + REST API)
- Схема и слой БД: `src/lib/db/schema.sql`, `src/lib/db/neon-store.ts`, `src/lib/db/local-store.ts`, `src/lib/db/repository.ts`, `scripts/db-init.ts`.
- Авторизация и AI: `src/lib/auth.ts`, `src/lib/ai/matcher.ts`, `src/lib/ai/provider.ts`.
- REST API: `/api/content`, `/api/qa`, `/api/qa/[id]`, `/api/chat`, `/api/chat/messages`, `/api/chat/messages/[id]`, `/api/bookings`, `/api/bookings/[id]`, `/api/admin/auth`.
- Главная страница (`src/app/page.tsx`, `force-dynamic`) и форма записи (`BookingAndContacts.tsx`) подключены к реальной БД Neon.
- Проверки после Шага 3: `npm.cmd run db:init`, `npm.cmd run lint`, `npx.cmd tsc --noEmit`, `npm.cmd run build` — все прошли без ошибок.

## Что создано на Шаге 4 (Виджет AI-ассистента)
- `src/components/assistant/FloatingAssistant.tsx`: фиксированный виджет `bottom-5 right-5`, сессия в `localStorage` (`apex_chat_session_id`), история из `GET /api/chat/messages`, отправка в `POST /api/chat`. Технические подписи источника («Из базы сервиса», «AI-ассистент») и кнопки редактирования/удаления скрыты от пользователя — источник хранится в БД (`data-source`) и виден только в `/admin`.
- Встроен в `src/components/site/HomePageClient.tsx`.
- Проверки после Шага 4: `npm.cmd run lint`, `npx.cmd tsc --noEmit`, `npm.cmd run build` — все прошли без ошибок.

## Что создано на Шаге 5 (Админ-панель `/admin`)
- `src/app/admin/page.tsx`, `src/components/admin/AdminPageClient.tsx`, `AdminLoginForm.tsx`, `AdminDashboard.tsx`.
- Вкладки: `ContentEditorTab.tsx` (цены UZS, контакты `+998`, бренд, Hero, метрики, услуги, отзывы), `QaManagerTab.tsx` (поиск, фильтр, добавление, правка AI/админ ответов, удаление), `ChatMessagesTab.tsx` (модерация всех чатов), `BookingsTab.tsx` (статусы заявок и статус отправки в Telegram).
- Проверки после Шага 5: `npm.cmd run lint`, `npx.cmd tsc --noEmit`, `npm.cmd run build` — все прошли без ошибок.

## Что создано на Шаге 6 (Telegram Mini App + Telegram Bot)
- `src/lib/telegram/webapp-types.ts`, `src/lib/telegram/bot.ts` (HMAC-SHA256 проверка `initData`, `sendBookingToTelegram`, `sendBotStartMenu`).
- `src/app/api/telegram/auth/route.ts`, `src/app/api/telegram/webhook/route.ts`.
- `POST /api/bookings` обновлён: сохраняет заявку в Neon DB (видна в `/admin`) и отправляет в того же Telegram-бота (`TELEGRAM_BOT_TOKEN` -> `TELEGRAM_ADMIN_CHAT_ID`).
- Интерфейс Mini App: `src/components/telegram/TelegramProvider.tsx`, `src/components/telegram/TelegramMiniAppClient.tsx`, `src/app/tg/layout.tsx`, `src/app/tg/page.tsx`.
- Проверки после Шага 6: `npm.cmd run lint`, `npx.cmd tsc --noEmit`, `npm.cmd run build` — все прошли без ошибок.

## Что создано и проверено на Шаге 7 (Финал)
- Улучшен матчер `src/lib/ai/matcher.ts` (взвешенная оценка ключевых фраз без размытия длинным списком синонимов).
- Настроены E2E-тесты: `playwright.config.ts`, `e2e/autoservice.spec.ts` (4 полных сценария: публичный сайт + запись, AI-ассистент с автосохранением и повторной выдачей из БД, админ-панель `/admin` со всеми 4 вкладками и проверкой `401`, Telegram Mini App `/tg`).
- Написан подробный `README.md` со всеми пошаговыми инструкциями (Neon, Gemini 3.1 Flash Lite, Groq, Telegram `@BotFather`).
- Финальная верификация: `npx.cmd next typegen`, `npm.cmd run lint`, `npx.cmd tsc --noEmit`, `npm.cmd run build`, `npx.cmd playwright test` (`4 passed` за 13.1с) — всё пройдено с 0 ошибок.

## Деплой на Vercel (через Vercel CLI)
- **Аккаунт / команда Vercel:** `proteachersweb-4361` / `teacherswebs-projects`
- **Проект Vercel:** `apex-autoservice` (связан с GitHub-репозиторием `ProTeacherWebs/apex-autoservice`)
- **Production URL:** https://apex-autoservice.vercel.app
  - Публичный сайт: https://apex-autoservice.vercel.app/
  - Telegram Mini App: https://apex-autoservice.vercel.app/tg
  - Админ-панель: https://apex-autoservice.vercel.app/admin
  - API контента (Neon DB): https://apex-autoservice.vercel.app/api/content
- **Исключения загрузки:** `.vercelignore` (исключает `video/`, `.local-data/`, `e2e/`, `playwright-report/`, `test-results/`, `.agents/`; готовые ассеты `public/images/*` и `public/videos/*` деплоятся).
- **Переменные окружения:** `DATABASE_URL` загружен в Vercel CLI; остальные переменные окружения пользователь добавляет вручную через Vercel Dashboard (**Settings -> Environment Variables**).
- **Проверка живых маршрутов после деплоя:** `/`, `/api/content`, `/tg`, `/admin`, `/videos/hero-bg.mp4` вернули HTTP 200.
