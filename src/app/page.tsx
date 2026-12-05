import { repository } from '@/lib/db/repository';
import { HomePageClient } from '@/components/site/HomePageClient';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const content = await repository.getSiteContent();
  return <HomePageClient initialContent={content} />;
}
