import type { Metadata } from 'next';
import { isAdminAuthenticated } from '@/lib/auth';
import { getStorageInfo } from '@/lib/db/repository';
import { AdminPageClient } from '@/components/admin/AdminPageClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'APEX MOTORWORKS — Панель управления',
  description: 'Управление контентом сайта, базой знаний AI, чатами и заявками.',
};

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();
  const storage = getStorageInfo();
  const usingDefaultPassword = !process.env.ADMIN_PASSWORD;

  return (
    <AdminPageClient
      initialAuthenticated={authenticated}
      storage={storage}
      usingDefaultPassword={usingDefaultPassword}
    />
  );
}
