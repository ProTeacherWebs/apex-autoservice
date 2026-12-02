import type { BrandInfo } from '@/lib/types';

interface FooterProps {
  brand: BrandInfo;
}

export function Footer({ brand }: FooterProps) {
  return (
    <footer className="overflow-hidden border-t border-white/10 bg-[#090A0D] pt-12 pb-6 text-[#9CA3AF]">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col items-start justify-between gap-6 border-b border-white/10 pb-8 sm:flex-row sm:items-center">
          <div>
            <div className="text-sm font-semibold text-white">{brand.name}</div>
            <div className="mt-1 text-xs">
              {brand.tagline} · Цены в сумах (UZS) · {brand.phone}
            </div>
          </div>

          <nav
            className="flex flex-wrap items-center gap-6 text-xs"
            aria-label="Навигация в подвале"
          >
            <a href="#services" className="transition-colors hover:text-white">
              Услуги
            </a>
            <a href="#process" className="transition-colors hover:text-white">
              Этапы
            </a>
            <a href="#workshop" className="transition-colors hover:text-white">
              Цех
            </a>
            <a href="#reviews" className="transition-colors hover:text-white">
              Отзывы
            </a>
            <a href="#booking" className="transition-colors hover:text-white">
              Запись
            </a>
          </nav>
        </div>

        <div
          aria-hidden="true"
          className="mt-6 select-none overflow-hidden whitespace-nowrap font-sans text-[length:var(--text-wordmark)] font-semibold leading-[0.88] tracking-[-0.045em] text-white/[0.1]"
        >
          {brand.name}
        </div>
      </div>
    </footer>
  );
}
