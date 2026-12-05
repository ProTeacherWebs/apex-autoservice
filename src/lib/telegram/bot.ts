import crypto from 'node:crypto';
import type { CreateBookingInput } from '@/lib/types';
import type { TelegramWebAppUser } from './webapp-types';

const TELEGRAM_API_BASE = 'https://api.telegram.org';
const MAX_AUTH_AGE_SECONDS = 60 * 60 * 24;

export function escapeTelegramHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function verifyTelegramInitData(
  initData: string,
  botToken: string
): { valid: boolean; user?: TelegramWebAppUser; error?: string } {
  if (!initData.trim() || !botToken.trim()) {
    return { valid: false, error: 'Отсутствуют initData или токен бота' };
  }

  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  if (!hash) {
    return { valid: false, error: 'Отсутствует подпись hash' };
  }

  const pairs: string[] = [];
  params.forEach((value, key) => {
    if (key !== 'hash') {
      pairs.push(`${key}=${value}`);
    }
  });
  pairs.sort();
  const dataCheckString = pairs.join('\n');

  const secretKey = crypto
    .createHmac('sha256', 'WebAppData')
    .update(botToken)
    .digest();

  const computedHash = crypto
    .createHmac('sha256', secretKey)
    .update(dataCheckString)
    .digest('hex');

  const hashBuf = Buffer.from(hash, 'utf8');
  const computedBuf = Buffer.from(computedHash, 'utf8');
  if (hashBuf.length !== computedBuf.length) {
    return { valid: false, error: 'Некорректная длина подписи' };
  }
  if (!crypto.timingSafeEqual(hashBuf, computedBuf)) {
    return { valid: false, error: 'Подпись initData не прошла проверку' };
  }

  const authDate = Number(params.get('auth_date') || '0');
  const nowSeconds = Math.floor(Date.now() / 1000);
  if (!authDate || nowSeconds - authDate > MAX_AUTH_AGE_SECONDS) {
    return { valid: false, error: 'Срок действия initData истёк' };
  }

  const rawUser = params.get('user');
  if (!rawUser) {
    return { valid: true };
  }

  try {
    const user = JSON.parse(rawUser) as TelegramWebAppUser;
    return { valid: true, user };
  } catch {
    return { valid: true };
  }
}

export async function sendBookingToTelegram(input: CreateBookingInput): Promise<{
  sent: boolean;
  messageId: string | null;
  error: string | null;
}> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_ADMIN_CHAT_ID?.trim();

  if (!token || !chatId) {
    return {
      sent: false,
      messageId: null,
      error: 'Бот не настроен (укажите TELEGRAM_BOT_TOKEN и TELEGRAM_ADMIN_CHAT_ID)',
    };
  }

  const sourceLabel =
    input.source === 'telegram_mini_app' ? 'Telegram Mini App' : 'Веб-сайт';

  const lines = [
    `<b>Новая заявка — APEX MOTORWORKS</b>`,
    `<b>Источник:</b> ${escapeTelegramHtml(sourceLabel)}`,
    `<b>Клиент:</b> ${escapeTelegramHtml(input.customerName)}`,
    `<b>Телефон:</b> <code>${escapeTelegramHtml(input.phone)}</code>`,
    `<b>Автомобиль:</b> ${escapeTelegramHtml(input.carModel)}`,
    `<b>Услуга:</b> ${escapeTelegramHtml(input.serviceTitle)}`,
    `<b>Желаемая дата:</b> ${escapeTelegramHtml(input.preferredDate)}`,
  ];

  if (input.telegramUsername) {
    lines.push(`<b>Telegram:</b> @${escapeTelegramHtml(input.telegramUsername)}`);
  } else if (input.telegramUserId) {
    lines.push(`<b>Telegram ID:</b> <code>${escapeTelegramHtml(input.telegramUserId)}</code>`);
  }

  if (input.comment?.trim()) {
    lines.push(`<b>Комментарий:</b> ${escapeTelegramHtml(input.comment.trim())}`);
  }

  try {
    const res = await fetch(`${TELEGRAM_API_BASE}/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({
        chat_id: chatId,
        text: lines.join('\n'),
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
    });

    const payload = (await res.json()) as {
      ok?: boolean;
      result?: { message_id?: number };
      description?: string;
    };

    if (!res.ok || !payload.ok) {
      return {
        sent: false,
        messageId: null,
        error: payload.description || `HTTP ${res.status}`,
      };
    }

    return {
      sent: true,
      messageId: payload.result?.message_id ? String(payload.result.message_id) : null,
      error: null,
    };
  } catch (err) {
    return {
      sent: false,
      messageId: null,
      error: err instanceof Error ? err.message : 'Сбой отправки в Telegram API',
    };
  }
}

export async function sendBotStartMenu(chatId: number | string): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  if (!token) return;

  const baseUrl = process.env.TELEGRAM_MINI_APP_URL?.trim().replace(/\/+$/, '');
  const miniAppUrl = baseUrl ? `${baseUrl}/tg` : '';

  const replyMarkup = miniAppUrl
    ? {
        inline_keyboard: [
          [
            {
              text: 'Открыть сервис APEX MOTORWORKS',
              web_app: { url: miniAppUrl },
            },
          ],
        ],
      }
    : undefined;

  try {
    await fetch(`${TELEGRAM_API_BASE}/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({
        chat_id: chatId,
        text:
          'Добро пожаловать в APEX MOTORWORKS (Ташкент).\n' +
          'Откройте приложение ниже, чтобы посмотреть цены в сумах, задать вопрос AI-ассистенту или записаться на сервис.',
        ...(replyMarkup ? { reply_markup: replyMarkup } : {}),
      }),
    });
  } catch {
    // Non-critical webhook reply error
  }
}
