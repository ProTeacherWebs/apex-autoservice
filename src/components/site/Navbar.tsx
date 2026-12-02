'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { List, Phone, Wrench, X } from '@phosphor-icons/react';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { MOTION_DUR_FAST, MOTION_EASE_OUT_EXPO } from '@/lib/motion';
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
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const currentY = window.scrollY;
      if (currentY > 120 && currentY > lastY.current + 6 && !mobileOpen) {
        setHidden(true);
      } else if (currentY < lastY.current - 4 || currentY <= 80) {
        setHidden(false);
      }
      lastY.current = currentY;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [mobileOpen]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 border-b border-white/[0.08] bg-[#090A0D]/88 backdrop-blur-md transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        hidden ? '-translate-y-full' : 'translate-y-0'
      }`}
    >
      {/* Native CSS scroll-progress bar */}
      <div
        aria-hidden="true"
        className="scroll-progress-bar absolute bottom-0 left-0 h-[2px] w-full bg-[#F04A1D]"
      />

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-3 text-white transition-opacity hover:opacity-85"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-md border border-white/15 bg-[#12141A] text-[#F04A1D]">
            <Wrench size={16} weight="regular" aria-hidden="true" />
          </span>
          <span className="flex items-baseline gap-2.5">
            <span className="text-sm font-semibold tracking-tight text-white">
              {brand.name}
            </span>
            <span className="hidden font-mono text-[11px] text-[#9CA3AF] sm:inline">
              [TASHKENT]
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Основная навигация">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="whitespace-nowrap text-sm font-medium text-[#9CA3AF] transition-colors duration-150 hover:text-white"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-5 lg:flex">
          <a
            href={`tel:${brand.phone.replace(/[^\d+]/g, '')}`}
            className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono text-xs text-[#D1D5DB] tabular-nums transition-colors hover:text-white"
          >
            <Phone size={14} weight="regular" className="text-[#F04A1D]" aria-hidden="true" />
            <span>{brand.phone}</span>
          </a>
          <MagneticButton
            href="#booking"
            className="inline-flex h-10 shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-[#F04A1D] px-4 text-xs font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-[#D93E14] active:scale-[0.98]"
          >
            Записаться на сервис
          </MagneticButton>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#12141A] text-white transition-colors hover:border-white/30 lg:hidden"
          aria-label={mobileOpen ? 'Закрыть меню' : 'Открыть меню'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={18} weight="regular" /> : <List size={18} weight="regular" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: MOTION_DUR_FAST, ease: MOTION_EASE_OUT_EXPO }}
            className="border-t border-white/[0.08] bg-[#090A0D] px-5 pb-5 pt-3 lg:hidden"
          >
            <nav className="flex flex-col gap-1" aria-label="Мобильное меню">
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
                <Phone size={14} weight="regular" className="text-[#F04A1D]" aria-hidden="true" />
                <span>{brand.phone}</span>
              </a>
              <a
                href="#booking"
                onClick={() => setMobileOpen(false)}
                className="mt-2 inline-flex h-11 items-center justify-center rounded-lg bg-[#F04A1D] px-5 text-sm font-semibold text-white transition-[background-color,transform] hover:bg-[#D93E14] active:scale-[0.98]"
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
