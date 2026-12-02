'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { List, X, Wrench } from '@phosphor-icons/react';
import type { BrandInfo } from '@/lib/types';

interface NavbarProps {
  brand: BrandInfo;
}

const NAV_LINKS = [
  { href: '#services', label: 'Услуги' },
  { href: '#process', label: 'Этапы' },
  { href: '#workshop', label: 'Цех' },
  { href: '#reviews', label: 'Отзывы' },
  { href: '#contacts', label: 'Контакты' },
];

export function Navbar({ brand }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 h-[68px] border-b border-white/10 bg-[#0C0E12]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-3 text-[#F3F4F6] transition-opacity hover:opacity-90"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#14171E] text-[#E84A27]">
            <Wrench size={18} weight="regular" aria-hidden="true" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-sm font-semibold tracking-tight text-white">
              {brand.name}
            </span>
            <span className="mt-1 font-mono text-[11px] text-[#9CA3AF]">
              Ташкент
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Основная навигация">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="whitespace-nowrap text-sm font-medium text-[#D1D5DB] transition-colors hover:text-white"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-5 lg:flex">
          <Link
            href="/admin"
            className="whitespace-nowrap text-sm font-medium text-[#9CA3AF] transition-colors hover:text-white"
          >
            Админка
          </Link>
          <a
            href="#booking"
            className="inline-flex h-10 shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-[#E84A27] px-5 text-sm font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-[#CF3E1E] active:scale-[0.98]"
          >
            Записаться на сервис
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-[#14171E] text-[#F3F4F6] transition-colors hover:border-white/25 lg:hidden"
          aria-label={mobileOpen ? 'Закрыть меню' : 'Открыть меню'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={20} weight="regular" /> : <List size={20} weight="regular" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="border-b border-white/10 bg-[#0C0E12] px-5 pb-6 pt-4 lg:hidden"
          >
            <nav className="flex flex-col gap-3" aria-label="Мобильное меню">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-[#E5E7EB] transition-colors hover:bg-[#14171E]"
                >
                  {item.label}
                </a>
              ))}
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#9CA3AF] transition-colors hover:bg-[#14171E] hover:text-white"
              >
                Админка
              </Link>
              <a
                href="#booking"
                onClick={() => setMobileOpen(false)}
                className="mt-2 inline-flex h-11 items-center justify-center rounded-lg bg-[#E84A27] px-5 text-sm font-semibold text-white transition-[background-color,transform] hover:bg-[#CF3E1E] active:scale-[0.98]"
              >
                Записаться на сервис
              </a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
