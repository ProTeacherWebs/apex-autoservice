<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Локальные скиллы проекта

В проекте локально подключены пять скиллов:
1. `.agents/skills/frontend-atlas/SKILL.md` (`GOATED-UI-SKILL` / `frontend-atlas` — Awwwards-рецепты, OKLCH, Utopia `clamp()`, scroll choreography, typography)
2. `.agents/skills/taste-skill/SKILL.md` (`design-taste-frontend` / tasteskill 2.5.1)
3. `.agents/skills/unslop/SKILL.md` (`unslop` by @heydamir)
4. `.agents/skills/remotion/SKILL.md` (Remotion video generation best practices)
5. `.agents/skills/hyperframes/SKILL.md` (HyperFrames HTML/GSAP to video)

Перед созданием или изменением UI-компонентов обязательно применять правила из обоих скиллов:
- Единая выверенная палитра без AI-градиентов, свечений, эмодзи и декоративного шума.
- Чёткая типографика (`Manrope` + `JetBrains Mono`), строгая сетка отступов (4px), один набор иконок (`@phosphor-icons/react`).
- Реальные фото-ассеты в `public/images/`, живые анимации на `motion/react` и `gsap`.
- Вся работа ведётся поэтапно строго по `TASKS.md` с коммитом и пушем после каждого шага.
- При длинной сессии (~200k токенов) фиксировать все важные решения в `SESSION_MEMORY.md` и использовать `/compact`.
