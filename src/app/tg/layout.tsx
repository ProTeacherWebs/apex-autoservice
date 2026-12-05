import type { Metadata } from 'next';
import { TelegramProvider } from '@/components/telegram/TelegramProvider';

export const metadata: Metadata = {
  title: 'APEX MOTORWORKS — Telegram Mini App',
  description: 'Запись на сервис, прайс в сумах и AI-консультант в Telegram.',
};

export default function TelegramMiniAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <TelegramProvider>{children}</TelegramProvider>;
}
