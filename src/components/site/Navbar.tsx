'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { List, Phone, Wrench, X } from '@phosphor-icons/react';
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
    <header className="fixed inset-x-0 top-4 z-40 px-4 sm:px-6">
      <div className="mx-auto flex h-[60px] max-w-6xl items-center justify-between gap-4 rounded-2xl border border-white/[0.1] bg-[#0A0C10]/85 px-4 shadow-[0_12px_40px_rgba(0,0,0,0.55)] backdrop-blur-md sm:px-5">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-3 text-white transition-opacity hover:opacity-90"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-[#12161F] text-[#FF4D24]">
            <Wrench size={16} weight="regular" aria-hidden="true" />
          </span>
          <span className="text-sm font-semibold tracking-tight text-white">
            {brand.name}
          </span>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Основная навигация">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="whitespace-nowrap text-sm font-medium text-[#9CA3AF] transition-colors hover:text-white"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-4 lg:flex">
          <a
            href={`tel:${brand.phone.replace(/[^\d+]/g, '')}`}
            className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono text-xs text-[#D1D5DB] tabular-nums transition-colors hover:text-white"
          >
            <Phone size={14} weight="regular" className="text-[#FF4D24]" aria-hidden="true" />
            <span>{brand.phone}</span>
          </a>
          <a
            href="#booking"
            className="inline-flex h-9 shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-[#FF4D24] px-4 text-xs font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-[#E03E19] active:scale-[0.98]"
          >
            Записаться на сервис
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-[#12161F] text-white transition-colors hover:border-white/25 lg:hidden"
          aria-label={mobileOpen ? 'Закрыть меню' : 'Открыть меню'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={18} weight="regular" /> : <List size={18} weight="regular" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mt-2 max-w-6xl rounded-2xl border border-white/[0.1] bg-[#0A0C10]/95 p-4 shadow-2xl backdrop-blur-md lg:hidden"
          >
            <nav className="flex flex-col gap-1.5" aria-label="Мобильное меню">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#E5E7EB] transition-colors hover:bg-white/[0.06]"
                >
                  {item.label}
                </a>
              ))}
              <a
                href={`tel:${brand.phone.replace(/[^\d+]/g, '')}`}
                className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 font-mono text-xs text-[#D1D5DB] tabular-nums"
              >
                <Phone size={14} weight="regular" className="text-[#FF4D24]" aria-hidden="true" />
                <span>{brand.phone}</span>
              </a>
              <a
                href="#booking"
                onClick={() => setMobileOpen(false)}
                className="mt-2 inline-flex h-11 items-center justify-center rounded-lg bg-[#FF4D24] px-5 text-sm font-semibold text-white transition-[background-color,transform] hover:bg-[#E03E19] active:scale-[0.98]"
              >
                Записаться на сервис
              </a>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
