import type { Metadata } from 'next';
import { JetBrains_Mono, Manrope } from 'next/font/google';
import './globals.css';

const manrope = Manrope({
  variable: '--font-manrope',
  subsets: ['latin', 'cyrillic'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-jetbrains-mono',
  subsets: ['latin', 'cyrillic'],
  weight: ['400', '500', '600'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'APEX MOTORWORKS — Инженерный автосервис в Ташкенте',
  description:
    'Точная компьютерная диагностика, плановое ТО, ремонт ходовой и сервис гибридных автомобилей в Ташкенте. Прозрачная смета в сумах и онлайн-запись.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ru"
      className={`${manrope.variable} ${jetbrainsMono.variable} h-full scroll-smooth antialiased`}
    >
      <body className="min-h-full bg-[#0C0E12] font-sans text-[#F3F4F6] selection:bg-[#E84A27] selection:text-white">
        {children}
      </body>
    </html>
  );
}
