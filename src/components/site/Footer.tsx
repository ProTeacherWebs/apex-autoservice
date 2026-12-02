import Link from 'next/link';
import type { BrandInfo } from '@/lib/types';

interface FooterProps {
  brand: BrandInfo;
}

export function Footer({ brand }: FooterProps) {
  return (
    <footer className="border-t border-white/10 bg-[#0C0E12] py-10 text-[#9CA3AF]">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-5 sm:flex-row sm:items-center sm:px-8">
        <div>
          <div className="text-sm font-semibold text-white">{brand.name}</div>
          <div className="mt-1 text-xs">
            {brand.tagline} · Цены в сумах (UZS) · {brand.phone}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs">
          <a href="#services" className="transition-colors hover:text-white">
            Услуги
          </a>
          <a href="#process" className="transition-colors hover:text-white">
            Этапы
          </a>
          <a href="#booking" className="transition-colors hover:text-white">
            Запись
          </a>
          <Link href="/admin" className="transition-colors hover:text-white">
            Панель администратора
          </Link>
        </div>
      </div>
    </footer>
  );
}
