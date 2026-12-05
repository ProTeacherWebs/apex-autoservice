import { repository } from '@/lib/db/repository';
import { TelegramMiniAppClient } from '@/components/telegram/TelegramMiniAppClient';

export const dynamic = 'force-dynamic';

export default async function TelegramMiniAppPage() {
  const content = await repository.getSiteContent();
  return <TelegramMiniAppClient initialContent={content} />;
}
