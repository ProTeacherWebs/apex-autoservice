import { DEFAULT_SITE_CONTENT } from '@/lib/seed-data';
import { HomePageClient } from '@/components/site/HomePageClient';

export default function HomePage() {
  return <HomePageClient initialContent={DEFAULT_SITE_CONTENT} />;
}
