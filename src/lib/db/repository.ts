import { getActiveAiProvider } from '@/lib/ai/provider';
import { localStore } from './local-store';
import { neonStore } from './neon-store';

export function isNeonActive(): boolean {
  const mode = process.env.STORAGE_MODE?.toLowerCase();
  if (mode === 'local') return false;
  if (mode === 'neon') return Boolean(process.env.DATABASE_URL?.trim());
  return Boolean(process.env.DATABASE_URL?.trim());
}

function getStore() {
  return isNeonActive() ? neonStore : localStore;
}

export function getStorageInfo() {
  return {
    driver: (isNeonActive() ? 'neon' : 'local') as 'neon' | 'local',
    aiProvider: getActiveAiProvider(),
    telegramConfigured: Boolean(
      process.env.TELEGRAM_BOT_TOKEN?.trim() && process.env.TELEGRAM_ADMIN_CHAT_ID?.trim()
    ),
  };
}

export const repository = {
  getSiteContent: () => getStore().getSiteContent(),
  updateSiteContent: (content: Parameters<typeof neonStore.updateSiteContent>[0]) =>
    getStore().updateSiteContent(content),

  listQaEntries: (search?: string, source?: 'admin' | 'ai') =>
    getStore().listQaEntries(search, source),
  getQaEntryById: (id: string) => getStore().getQaEntryById(id),
  createQaEntry: (input: Parameters<typeof neonStore.createQaEntry>[0]) =>
    getStore().createQaEntry(input),
  updateQaEntry: (id: string, patch: Parameters<typeof neonStore.updateQaEntry>[1]) =>
    getStore().updateQaEntry(id, patch),
  deleteQaEntry: (id: string) => getStore().deleteQaEntry(id),
  incrementQaHits: (id: string) => getStore().incrementQaHits(id),

  listChatMessages: (sessionId?: string) => getStore().listChatMessages(sessionId),
  getChatMessageById: (id: string) => getStore().getChatMessageById(id),
  createChatMessage: (input: Parameters<typeof neonStore.createChatMessage>[0]) =>
    getStore().createChatMessage(input),
  updateChatMessage: (id: string, content: string, editedByAdmin = false) =>
    getStore().updateChatMessage(id, content, editedByAdmin),
  deleteChatMessage: (id: string) => getStore().deleteChatMessage(id),

  listBookings: () => getStore().listBookings(),
  createBooking: (
    input: Parameters<typeof neonStore.createBooking>[0],
    telegramMeta?: Parameters<typeof neonStore.createBooking>[1]
  ) => getStore().createBooking(input, telegramMeta),
  updateBookingStatus: (id: string, status: Parameters<typeof neonStore.updateBookingStatus>[1]) =>
    getStore().updateBookingStatus(id, status),
  deleteBooking: (id: string) => getStore().deleteBooking(id),
};
