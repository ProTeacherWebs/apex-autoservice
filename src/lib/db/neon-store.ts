import crypto from 'node:crypto';
import { neon } from '@neondatabase/serverless';
import { extractKeywords, normalizeQuestion } from '@/lib/ai/matcher';
import { DEFAULT_QA_SEED, DEFAULT_SITE_CONTENT } from '@/lib/seed-data';
import type {
  Booking,
  ChatMessage,
  CreateBookingInput,
  QaEntry,
  SiteContent,
} from '@/lib/types';

let readyPromise: Promise<void> | null = null;

function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error('DATABASE_URL is not configured');
  }
  return neon(url);
}

function toIso(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === 'string') return value;
  return new Date().toISOString();
}

function mapQaRow(row: Record<string, unknown>): QaEntry {
  return {
    id: String(row.id),
    question: String(row.question),
    normalizedQuestion: String(row.normalized_question),
    keywords: Array.isArray(row.keywords) ? row.keywords.map(String) : [],
    answer: String(row.answer),
    source: row.source === 'ai' ? 'ai' : 'admin',
    hits: Number(row.hits ?? 0),
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
}

function mapMessageRow(row: Record<string, unknown>): ChatMessage {
  const rawSource = String(row.source);
  const source: ChatMessage['source'] =
    rawSource === 'kb' || rawSource === 'ai' || rawSource === 'admin_edited'
      ? rawSource
      : 'user';

  return {
    id: String(row.id),
    sessionId: String(row.session_id),
    role: row.role === 'assistant' ? 'assistant' : 'user',
    content: String(row.content),
    source,
    qaEntryId: row.qa_entry_id ? String(row.qa_entry_id) : null,
    edited: Boolean(row.edited),
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
}

function mapBookingRow(row: Record<string, unknown>): Booking {
  const rawStatus = String(row.status);
  const status: Booking['status'] =
    rawStatus === 'confirmed' || rawStatus === 'done' || rawStatus === 'cancelled'
      ? rawStatus
      : 'new';

  return {
    id: String(row.id),
    customerName: String(row.customer_name),
    phone: String(row.phone),
    carModel: String(row.car_model),
    serviceTitle: String(row.service_title),
    preferredDate: String(row.preferred_date),
    comment: String(row.comment ?? ''),
    source: row.source === 'telegram_mini_app' ? 'telegram_mini_app' : 'web',
    telegramSent: Boolean(row.telegram_sent),
    telegramMessageId: row.telegram_message_id ? String(row.telegram_message_id) : null,
    telegramError: row.telegram_error ? String(row.telegram_error) : null,
    status,
    createdAt: toIso(row.created_at),
  };
}

async function initSchemaAndSeed(): Promise<void> {
  const sql = getSql();

  await sql`
    CREATE TABLE IF NOT EXISTS site_content (
      id TEXT PRIMARY KEY,
      data JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS qa_entries (
      id TEXT PRIMARY KEY,
      question TEXT NOT NULL,
      normalized_question TEXT NOT NULL,
      keywords TEXT[] NOT NULL DEFAULT '{}',
      answer TEXT NOT NULL,
      source TEXT NOT NULL CHECK (source IN ('admin', 'ai')),
      hits INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS idx_qa_normalized_question ON qa_entries (normalized_question)
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS chat_messages (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
      content TEXT NOT NULL,
      source TEXT NOT NULL CHECK (source IN ('user', 'kb', 'ai', 'admin_edited')),
      qa_entry_id TEXT NULL,
      edited BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS idx_chat_messages_session ON chat_messages (session_id, created_at)
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS bookings (
      id TEXT PRIMARY KEY,
      customer_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      car_model TEXT NOT NULL,
      service_title TEXT NOT NULL,
      preferred_date TEXT NOT NULL,
      comment TEXT NOT NULL DEFAULT '',
      source TEXT NOT NULL CHECK (source IN ('web', 'telegram_mini_app')) DEFAULT 'web',
      telegram_sent BOOLEAN NOT NULL DEFAULT FALSE,
      telegram_message_id TEXT NULL,
      telegram_error TEXT NULL,
      status TEXT NOT NULL CHECK (status IN ('new', 'confirmed', 'done', 'cancelled')) DEFAULT 'new',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  const existingContent = await sql`SELECT id FROM site_content WHERE id = 'main' LIMIT 1`;
  if (existingContent.length === 0) {
    await sql`
      INSERT INTO site_content (id, data)
      VALUES ('main', ${JSON.stringify(DEFAULT_SITE_CONTENT)}::jsonb)
      ON CONFLICT (id) DO NOTHING
    `;
  }

  const existingQa = await sql`SELECT COUNT(*)::int AS cnt FROM qa_entries`;
  const qaCount = Number(existingQa[0]?.cnt ?? 0);
  if (qaCount === 0) {
    for (const item of DEFAULT_QA_SEED) {
      await sql`
        INSERT INTO qa_entries (id, question, normalized_question, keywords, answer, source, hits)
        VALUES (
          ${item.id},
          ${item.question},
          ${normalizeQuestion(item.question)},
          ${item.keywords},
          ${item.answer},
          ${item.source},
          0
        )
        ON CONFLICT (id) DO NOTHING
      `;
    }
  }
}

export async function ensureNeonReady(): Promise<void> {
  if (!readyPromise) {
    readyPromise = initSchemaAndSeed().catch((err) => {
      readyPromise = null;
      throw err;
    });
  }
  await readyPromise;
}

export const neonStore = {
  async getSiteContent(): Promise<SiteContent> {
    await ensureNeonReady();
    const sql = getSql();
    const rows = await sql`SELECT data FROM site_content WHERE id = 'main' LIMIT 1`;
    if (rows.length === 0 || !rows[0]?.data) {
      return DEFAULT_SITE_CONTENT;
    }
    return rows[0].data as SiteContent;
  },

  async updateSiteContent(content: SiteContent): Promise<SiteContent> {
    await ensureNeonReady();
    const sql = getSql();
    await sql`
      INSERT INTO site_content (id, data, updated_at)
      VALUES ('main', ${JSON.stringify(content)}::jsonb, NOW())
      ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()
    `;
    return content;
  },

  async listQaEntries(search?: string, source?: 'admin' | 'ai'): Promise<QaEntry[]> {
    await ensureNeonReady();
    const sql = getSql();
    const rows =
      source === 'admin' || source === 'ai'
        ? await sql`SELECT * FROM qa_entries WHERE source = ${source} ORDER BY updated_at DESC`
        : await sql`SELECT * FROM qa_entries ORDER BY updated_at DESC`;

    const entries = rows.map((r) => mapQaRow(r as Record<string, unknown>));
    if (!search?.trim()) return entries;

    const q = search.trim().toLowerCase();
    return entries.filter(
      (item) =>
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.keywords.some((kw) => kw.toLowerCase().includes(q))
    );
  },

  async getQaEntryById(id: string): Promise<QaEntry | null> {
    await ensureNeonReady();
    const sql = getSql();
    const rows = await sql`SELECT * FROM qa_entries WHERE id = ${id} LIMIT 1`;
    return rows[0] ? mapQaRow(rows[0] as Record<string, unknown>) : null;
  },

  async createQaEntry(input: {
    question: string;
    answer: string;
    keywords?: string[];
    source?: 'admin' | 'ai';
  }): Promise<QaEntry> {
    await ensureNeonReady();
    const sql = getSql();
    const id = `qa-${crypto.randomUUID()}`;
    const normalized = normalizeQuestion(input.question);
    const keywords =
      input.keywords && input.keywords.length > 0
        ? input.keywords
        : extractKeywords(input.question);
    const source = input.source === 'ai' ? 'ai' : 'admin';

    const rows = await sql`
      INSERT INTO qa_entries (id, question, normalized_question, keywords, answer, source, hits)
      VALUES (${id}, ${input.question.trim()}, ${normalized}, ${keywords}, ${input.answer.trim()}, ${source}, 0)
      RETURNING *
    `;
    return mapQaRow(rows[0] as Record<string, unknown>);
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
    await ensureNeonReady();
    const existing = await this.getQaEntryById(id);
    if (!existing) return null;

    const nextQuestion = patch.question?.trim() || existing.question;
    const nextNormalized = normalizeQuestion(nextQuestion);
    const nextKeywords = patch.keywords ?? existing.keywords;
    const nextAnswer = patch.answer?.trim() || existing.answer;
    const nextSource = patch.source ?? existing.source;

    const sql = getSql();
    const rows = await sql`
      UPDATE qa_entries
      SET
        question = ${nextQuestion},
        normalized_question = ${nextNormalized},
        keywords = ${nextKeywords},
        answer = ${nextAnswer},
        source = ${nextSource},
        updated_at = NOW()
      WHERE id = ${id}
      RETURNING *
    `;
    return rows[0] ? mapQaRow(rows[0] as Record<string, unknown>) : null;
  },

  async deleteQaEntry(id: string): Promise<boolean> {
    await ensureNeonReady();
    const sql = getSql();
    const rows = await sql`DELETE FROM qa_entries WHERE id = ${id} RETURNING id`;
    return rows.length > 0;
  },

  async incrementQaHits(id: string): Promise<void> {
    await ensureNeonReady();
    const sql = getSql();
    await sql`UPDATE qa_entries SET hits = hits + 1 WHERE id = ${id}`;
  },

  async listChatMessages(sessionId?: string): Promise<ChatMessage[]> {
    await ensureNeonReady();
    const sql = getSql();
    const rows = sessionId
      ? await sql`
          SELECT * FROM chat_messages
          WHERE session_id = ${sessionId}
          ORDER BY created_at ASC
        `
      : await sql`
          SELECT * FROM chat_messages
          ORDER BY created_at DESC
          LIMIT 250
        `;
    return rows.map((r) => mapMessageRow(r as Record<string, unknown>));
  },

  async getChatMessageById(id: string): Promise<ChatMessage | null> {
    await ensureNeonReady();
    const sql = getSql();
    const rows = await sql`SELECT * FROM chat_messages WHERE id = ${id} LIMIT 1`;
    return rows[0] ? mapMessageRow(rows[0] as Record<string, unknown>) : null;
  },

  async createChatMessage(input: {
    sessionId: string;
    role: 'user' | 'assistant';
    content: string;
    source: 'user' | 'kb' | 'ai' | 'admin_edited';
    qaEntryId?: string | null;
  }): Promise<ChatMessage> {
    await ensureNeonReady();
    const sql = getSql();
    const id = `msg-${crypto.randomUUID()}`;
    const rows = await sql`
      INSERT INTO chat_messages (id, session_id, role, content, source, qa_entry_id, edited)
      VALUES (
        ${id},
        ${input.sessionId},
        ${input.role},
        ${input.content},
        ${input.source},
        ${input.qaEntryId ?? null},
        FALSE
      )
      RETURNING *
    `;
    return mapMessageRow(rows[0] as Record<string, unknown>);
  },

  async updateChatMessage(
    id: string,
    content: string,
    editedByAdmin = false
  ): Promise<ChatMessage | null> {
    await ensureNeonReady();
    const existing = await this.getChatMessageById(id);
    if (!existing) return null;

    const nextSource =
      editedByAdmin && existing.role === 'assistant' ? 'admin_edited' : existing.source;

    const sql = getSql();
    const rows = await sql`
      UPDATE chat_messages
      SET content = ${content.trim()}, source = ${nextSource}, edited = TRUE, updated_at = NOW()
      WHERE id = ${id}
      RETURNING *
    `;
    return rows[0] ? mapMessageRow(rows[0] as Record<string, unknown>) : null;
  },

  async deleteChatMessage(id: string): Promise<boolean> {
    await ensureNeonReady();
    const sql = getSql();
    const rows = await sql`DELETE FROM chat_messages WHERE id = ${id} RETURNING id`;
    return rows.length > 0;
  },

  async listBookings(): Promise<Booking[]> {
    await ensureNeonReady();
    const sql = getSql();
    const rows = await sql`SELECT * FROM bookings ORDER BY created_at DESC`;
    return rows.map((r) => mapBookingRow(r as Record<string, unknown>));
  },

  async createBooking(
    input: CreateBookingInput,
    telegramMeta?: { sent: boolean; messageId: string | null; error: string | null }
  ): Promise<Booking> {
    await ensureNeonReady();
    const sql = getSql();
    const id = `bk-${crypto.randomUUID()}`;
    const rows = await sql`
      INSERT INTO bookings (
        id,
        customer_name,
        phone,
        car_model,
        service_title,
        preferred_date,
        comment,
        source,
        telegram_sent,
        telegram_message_id,
        telegram_error,
        status
      )
      VALUES (
        ${id},
        ${input.customerName},
        ${input.phone},
        ${input.carModel},
        ${input.serviceTitle},
        ${input.preferredDate},
        ${input.comment || ''},
        ${input.source || 'web'},
        ${telegramMeta?.sent ?? false},
        ${telegramMeta?.messageId ?? null},
        ${telegramMeta?.error ?? null},
        'new'
      )
      RETURNING *
    `;
    return mapBookingRow(rows[0] as Record<string, unknown>);
  },

  async updateBookingStatus(
    id: string,
    status: Booking['status']
  ): Promise<Booking | null> {
    await ensureNeonReady();
    const sql = getSql();
    const rows = await sql`
      UPDATE bookings SET status = ${status} WHERE id = ${id} RETURNING *
    `;
    return rows[0] ? mapBookingRow(rows[0] as Record<string, unknown>) : null;
  },

  async deleteBooking(id: string): Promise<boolean> {
    await ensureNeonReady();
    const sql = getSql();
    const rows = await sql`DELETE FROM bookings WHERE id = ${id} RETURNING id`;
    return rows.length > 0;
  },

  async getTableCounts(): Promise<{
    siteContent: number;
    qaEntries: number;
    chatMessages: number;
    bookings: number;
  }> {
    await ensureNeonReady();
    const sql = getSql();
    const [c1, c2, c3, c4] = await Promise.all([
      sql`SELECT COUNT(*)::int AS cnt FROM site_content`,
      sql`SELECT COUNT(*)::int AS cnt FROM qa_entries`,
      sql`SELECT COUNT(*)::int AS cnt FROM chat_messages`,
      sql`SELECT COUNT(*)::int AS cnt FROM bookings`,
    ]);
    return {
      siteContent: Number(c1[0]?.cnt ?? 0),
      qaEntries: Number(c2[0]?.cnt ?? 0),
      chatMessages: Number(c3[0]?.cnt ?? 0),
      bookings: Number(c4[0]?.cnt ?? 0),
    };
  },
};
