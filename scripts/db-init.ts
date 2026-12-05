import fs from 'node:fs';
import path from 'node:path';
import { ensureNeonReady, neonStore } from '../src/lib/db/neon-store';

function loadEnvFile(filePath: string) {
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const val = trimmed.slice(eqIndex + 1).trim();
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

async function main() {
  loadEnvFile(path.resolve(process.cwd(), '.env.local'));
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL не найден в .env.local или переменных окружения');
  }

  await ensureNeonReady();
  const counts = await neonStore.getTableCounts();

  console.log('Neon PostgreSQL инициализирован успешно:');
  console.log(`- site_content: ${counts.siteContent} записей`);
  console.log(`- qa_entries: ${counts.qaEntries} записей`);
  console.log(`- chat_messages: ${counts.chatMessages} записей`);
  console.log(`- bookings: ${counts.bookings} записей`);
}

main().catch((err) => {
  console.error('Ошибка инициализации Neon БД:', err);
  process.exit(1);
});
