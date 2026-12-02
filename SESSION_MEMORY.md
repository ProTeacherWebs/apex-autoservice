# SESSION MEMORY — APEX MOTORWORKS

Этот файл хранит ключевой контекст проекта (архитектуру, принятые решения, контракты, результаты проверок и ссылки) для сохранения памяти при длинной работе (порог ~200k токенов / команда `/compact`).

## Текущий прогресс
- **Активный этап:** Завершён Шаг 1 из `TASKS.md`. Ожидается переход к Шагу 2.
- **Папка проекта:** `d:\Миша\15-00\apex-autoservice`
- **GitHub репозиторий:** https://github.com/ProTeacherWebs/apex-autoservice (ветка `master`)

## Среда и важные особенности
- ОС: Windows, PowerShell 5.1.
- Для npm/npx обязательно использовать `npm.cmd` и `npx.cmd` (из-за политики выполнения скриптов `npm.ps1`).
- Node.js: v24.20.0, Next.js: 16.4.6, React: 19.3.0, Tailwind CSS: v4 (`@tailwindcss/turbopack`).
- В `next.config.ts` включены `cacheComponents: true` и `partialPrefetching: true` (при реализации динамического чтения из БД на Шаге 3 учесть особенности Next.js 16).

## Подключённые локальные скиллы
- `.agents/skills/taste-skill/` (из `Leonxlnx/taste-skill`)
- `.agents/skills/unslop/` (из `heydamir/unslop`)

## Архитектурные решения
- БД: Neon PostgreSQL (`@neondatabase/serverless`) + локальный JSON fallback (`.local-data/db.json`) при `STORAGE_MODE=local` или отсутствии `DATABASE_URL`.
- AI: `gemini-3.1-flash-lite` (`@google/genai`) или Groq (`llama-3.3-70b-versatile`) + локальный fallback для E2E без ключей.
- Иконки: `@phosphor-icons/react` (без Lucide и без эмодзи).
- Шрифты: `Manrope` + `JetBrains Mono`.
- Анимации: `motion/react` + `gsap`.
