# SESSION MEMORY — APEX MOTORWORKS

Этот файл хранит ключевой контекст проекта (архитектуру, принятые решения, контракты, результаты проверок и ссылки) для сохранения памяти при длинной работе (порог ~200k токенов / команда `/compact`).

## Текущий прогресс
- **Активный этап:** Завершены Шаг 1 и Шаг 2 из `TASKS.md`. Ожидается переход к Шагу 3 (БД Neon через Neon CLI + REST API).
- **Папка проекта:** `d:\Миша\15-00\apex-autoservice`
- **GitHub репозиторий:** https://github.com/ProTeacherWebs/apex-autoservice (ветка `master`)

## Среда и важные особенности
- ОС: Windows, PowerShell 5.1. Для npm/npx использовать `npm.cmd` / `npx.cmd`.
- Neon CLI установлен глобально (`neon.cmd` v8.8.0), но при проверке `neon.cmd me` токен сессии истёк (`invalid_grant`). Перед Шагом 3 нужно обновить авторизацию: `neon.cmd login --profile DEFAULT` (или передать API-ключ `NEON_API_KEY`).
- Node.js: v24.20.0, Next.js: 16.4.6, React: 19.3.0, Tailwind CSS: v4.

## Локализация и форматы (требования заказчика)
- Все цены: только в Узбекских сумах (`priceFromUzs: number`, форматер `formatUzs` -> `680 000 сум`).
- Все номера телефонов: только формат Узбекистана `+998 (XX) XXX-XX-XX` (`formatUzPhoneInput`, `isValidUzPhone`).
- Порядок шагов в `TASKS.md` перестроен: после визуальной части (Шаг 2) идёт БД Neon через CLI (Шаг 3) -> AI-ассистент (Шаг 4) -> Админка (Шаг 5) -> Telegram Mini App + отправка обратной связи в того же Telegram-бота (Шаг 6) -> Аудит и E2E (Шаг 7).

## Что создано и обновлено на Шаге 2 (+ редизайн 21st.dev)
- Изображения: `public/images/hero-bay.png`, `diagnostics.png`, `brakes-suspension.png`, `detailing-bay.png`.
- Логика/форматеры: `src/lib/format.ts`, `src/lib/types.ts`, `src/lib/seed-data.ts`.
- UI-примитивы по референсам 21st.dev: `src/components/ui/SpotlightCard.tsx`, `src/components/ui/BlurText.tsx`.
- Фоновое видео Hero: сгенерировано через Remotion (`video/src/HeroBackground.tsx`, 360 кадров / 12 с / 30 fps) и оптимизировано через FFmpeg (`video/scripts/optimize-ffmpeg.mjs`, `ffmpeg-static`) в `public/videos/hero-bg.mp4` (1.31 МБ, 1280x720, H.264, `yuv420p`, `+faststart`) + `public/videos/hero-poster.jpg`.
- Локальные видео-скиллы в `.agents/skills/`: `remotion`, `hyperframes`.
- Дизайн-система: `src/app/layout.tsx` (`Manrope` + `JetBrains Mono`), `src/app/globals.css` (палитра `#060709` / `#0D1016` / `#FF4D24`, `.bg-tech-grid`, `.marquee-track`).
- Секции сайта (без слова «Админка» и без ссылки `/admin` на публичной странице): `src/components/site/Navbar.tsx`, `HeroSection.tsx`, `BrandMarquee.tsx`, `MetricsTelemetryStrip.tsx`, `ServicesBento.tsx`, `ProcessTimeline.tsx`, `WorkshopShowcase.tsx`, `ReviewsSection.tsx`, `BookingAndContacts.tsx`, `Footer.tsx`, `HomePageClient.tsx`, `src/app/page.tsx`.
- Проверки после редизайна: `npm.cmd run lint`, `npx.cmd tsc --noEmit`, `npm.cmd run build` — все прошли без ошибок.
