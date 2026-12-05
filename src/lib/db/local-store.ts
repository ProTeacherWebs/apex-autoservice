import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { extractKeywords, normalizeQuestion } from '@/lib/ai/matcher';
import { DEFAULT_QA_SEED, DEFAULT_SITE_CONTENT } from '@/lib/seed-data';
import type {
  Booking,
  ChatMessage,
  CreateBookingInput,
  QaEntry,
  SiteContent,
} from '@/lib/types';

interface LocalDbData {
  siteContent: SiteContent;
  qaEntries: QaEntry[];
  chatMessages: ChatMessage[];
  bookings: Booking[];
}

const DB_DIR = path.join(process.cwd(), '.local-data');
const DB_PATH = path.join(DB_DIR, 'db.json');

let queue: Promise<unknown> = Promise.resolve();

function createInitialDb(): LocalDbData {
  const now = new Date().toISOString();
  return {
    siteContent: DEFAULT_SITE_CONTENT,
    qaEntries: DEFAULT_QA_SEED.map((item) => ({
      id: item.id,
      question: item.question,
      normalizedQuestion: normalizeQuestion(item.question),
      keywords: item.keywords,
      answer: item.answer,
      source: item.source,
      hits: 0,
      createdAt: now,
      updatedAt: now,
    })),
    chatMessages: [],
    bookings: [],
  };
}

async function readDb(): Promise<LocalDbData> {
  try {
    const raw = await fs.readFile(DB_PATH, 'utf8');
    return JSON.parse(raw) as LocalDbData;
  } catch {
    const seeded = createInitialDb();
    await writeDb(seeded);
    return seeded;
  }
}

async function writeDb(data: LocalDbData): Promise<void> {
  await fs.mkdir(DB_DIR, { recursive: true });
  const tmpPath = `${DB_PATH}.${crypto.randomUUID()}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  await fs.rename(tmpPath, DB_PATH);
}

function enqueue<T>(fn: () => Promise<T>): Promise<T> {
  const next = queue.then(fn, fn);
  queue = next.catch(() => undefined);
  return next;
}

export const localStore = {
  async getSiteContent(): Promise<SiteContent> {
    const db = await readDb();
    return db.siteContent;
  },

  async updateSiteContent(content: SiteContent): Promise<SiteContent> {
    return enqueue(async () => {
      const db = await readDb();
      db.siteContent = content;
      await writeDb(db);
      return content;
    });
  },

  async listQaEntries(search?: string, source?: 'admin' | 'ai'): Promise<QaEntry[]> {
    const db = await readDb();
    let list = [...db.qaEntries].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    if (source === 'admin' || source === 'ai') {
      list = list.filter((item) => item.source === source);
    }
    if (search?.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (item) =>
          item.question.toLowerCase().includes(q) ||
          item.answer.toLowerCase().includes(q) ||
          item.keywords.some((kw) => kw.toLowerCase().includes(q))
      );
    }
    return list;
  },

  async getQaEntryById(id: string): Promise<QaEntry | null> {
    const db = await readDb();
    return db.qaEntries.find((item) => item.id === id) ?? null;
  },

  async createQaEntry(input: {
    question: string;
    answer: string;
    keywords?: string[];
    source?: 'admin' | 'ai';
  }): Promise<QaEntry> {
    return enqueue(async () => {
      const db = await readDb();
      const now = new Date().toISOString();
      const entry: QaEntry = {
        id: `qa-${crypto.randomUUID()}`,
        question: input.question.trim(),
        normalizedQuestion: normalizeQuestion(input.question),
        keywords:
          input.keywords && input.keywords.length > 0
            ? input.keywords
            : extractKeywords(input.question),
        answer: input.answer.trim(),
        source: input.source === 'ai' ? 'ai' : 'admin',
        hits: 0,
        createdAt: now,
        updatedAt: now,
      };
      db.qaEntries.unshift(entry);
      await writeDb(db);
      return entry;
    });
  },

  async updateQaEntry(
    id: string,
    patch: {
      question?: string;
      answer?: string;
      keywords?: string[];
      source?: 'admin' | 'ai';
    }
  ): Promise<QaEntry | null> {
    return enqueue(async () => {
      const db = await readDb();
      const idx = db.qaEntries.findIndex((item) => item.id === id);
      if (idx === -1) return null;

      const existing = db.qaEntries[idx];
      const nextQuestion = patch.question?.trim() || existing.question;
      const updated: QaEntry = {
        ...existing,
        question: nextQuestion,
        normalizedQuestion: normalizeQuestion(nextQuestion),
        keywords: patch.keywords ?? existing.keywords,
        answer: patch.answer?.trim() || existing.answer,
        source: patch.source ?? existing.source,
        updatedAt: new Date().toISOString(),
      };
      db.qaEntries[idx] = updated;
      await writeDb(db);
      return updated;
    });
  },

  async deleteQaEntry(id: string): Promise<boolean> {
    return enqueue(async () => {
      const db = await readDb();
      const before = db.qaEntries.length;
      db.qaEntries = db.qaEntries.filter((item) => item.id !== id);
      if (db.qaEntries.length === before) return false;
      await writeDb(db);
      return true;
    });
  },

  async incrementQaHits(id: string): Promise<void> {
    await enqueue(async () => {
      const db = await readDb();
      const item = db.qaEntries.find((q) => q.id === id);
      if (item) {
        item.hits += 1;
        await writeDb(db);
      }
    });
  },

  async listChatMessages(sessionId?: string): Promise<ChatMessage[]> {
    const db = await readDb();
    if (sessionId) {
      return db.chatMessages
        .filter((msg) => msg.sessionId === sessionId)
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    }
    return [...db.chatMessages]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 250);
  },

  async getChatMessageById(id: string): Promise<ChatMessage | null> {
    const db = await readDb();
    return db.chatMessages.find((msg) => msg.id === id) ?? null;
  },

  async createChatMessage(input: {
    sessionId: string;
    role: 'user' | 'assistant';
    content: string;
    source: 'user' | 'kb' | 'ai' | 'admin_edited';
    qaEntryId?: string | null;
  }): Promise<ChatMessage> {
    return enqueue(async () => {
      const db = await readDb();
      const now = new Date().toISOString();
      const message: ChatMessage = {
        id: `msg-${crypto.randomUUID()}`,
        sessionId: input.sessionId,
        role: input.role,
        content: input.content,
        source: input.source,
        qaEntryId: input.qaEntryId ?? null,
        edited: false,
        createdAt: now,
        updatedAt: now,
      };
      db.chatMessages.push(message);
      await writeDb(db);
      return message;
    });
  },

  async updateChatMessage(
    id: string,
    content: string,
    editedByAdmin = false
  ): Promise<ChatMessage | null> {
    return enqueue(async () => {
      const db = await readDb();
      const idx = db.chatMessages.findIndex((msg) => msg.id === id);
      if (idx === -1) return null;

      const existing = db.chatMessages[idx];
      const updated: ChatMessage = {
        ...existing,
        content: content.trim(),
        source:
          editedByAdmin && existing.role === 'assistant'
            ? 'admin_edited'
            : existing.source,
        edited: true,
        updatedAt: new Date().toISOString(),
      };
      db.chatMessages[idx] = updated;
      await writeDb(db);
      return updated;
    });
  },

  async deleteChatMessage(id: string): Promise<boolean> {
    return enqueue(async () => {
      const db = await readDb();
      const before = db.chatMessages.length;
      db.chatMessages = db.chatMessages.filter((msg) => msg.id !== id);
      if (db.chatMessages.length === before) return false;
      await writeDb(db);
      return true;
    });
  },

  async listBookings(): Promise<Booking[]> {
    const db = await readDb();
    return [...db.bookings].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async createBooking(
    input: CreateBookingInput,
    telegramMeta?: { sent: boolean; messageId: string | null; error: string | null }
  ): Promise<Booking> {
    return enqueue(async () => {
      const db = await readDb();
      const booking: Booking = {
        id: `bk-${crypto.randomUUID()}`,
        customerName: input.customerName,
        phone: input.phone,
        carModel: input.carModel,
        serviceTitle: input.serviceTitle,
        preferredDate: input.preferredDate,
        comment: input.comment || '',
        source: input.source || 'web',
        telegramSent: telegramMeta?.sent ?? false,
        telegramMessageId: telegramMeta?.messageId ?? null,
        telegramError: telegramMeta?.error ?? null,
        status: 'new',
        createdAt: new Date().toISOString(),
      };
      db.bookings.unshift(booking);
      await writeDb(db);
      return booking;
    });
  },

  async updateBookingStatus(
    id: string,
    status: Booking['status']
  ): Promise<Booking | null> {
    return enqueue(async () => {
      const db = await readDb();
      const booking = db.bookings.find((b) => b.id === id);
      if (!booking) return null;
      booking.status = status;
      await writeDb(db);
      return booking;
    });
  },

  async deleteBooking(id: string): Promise<boolean> {
    return enqueue(async () => {
      const db = await readDb();
      const before = db.bookings.length;
      db.bookings = db.bookings.filter((b) => b.id !== id);
      if (db.bookings.length === before) return false;
      await writeDb(db);
      return true;
    });
  },
};
