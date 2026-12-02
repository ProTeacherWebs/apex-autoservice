import type { BrandInfo } from '@/lib/types';

interface FooterProps {
  brand: BrandInfo;
}

export function Footer({ brand }: FooterProps) {
  return (
    <footer className="border-t border-white/[0.08] bg-[#060709] py-10 text-[#9CA3AF]">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-5 sm:flex-row sm:items-center sm:px-8">
        <div>
          <div className="text-sm font-semibold text-white">{brand.name}</div>
          <div className="mt-1 text-xs">
            {brand.tagline} · Цены в сумах (UZS) · {brand.phone}
          </div>
        </div>

        <nav className="flex flex-wrap items-center gap-6 text-xs" aria-label="Навигация в подвале">
          <a href="#services" className="transition-colors hover:text-white">
            Услуги
          </a>
          <a href="#process" className="transition-colors hover:text-white">
            Этапы
          </a>
          <a href="#workshop" className="transition-colors hover:text-white">
            Цех
          </a>
          <a href="#booking" className="transition-colors hover:text-white">
            Запись
          </a>
        </nav>
      </div>
    </footer>
  );
}
