import type { QaEntry } from '@/lib/types';

const GENERIC_QUESTION_STOPWORDS = new Set([
  'и',
  'в',
  'во',
  'на',
  'по',
  'за',
  'от',
  'до',
  'из',
  'к',
  'у',
  'о',
  'об',
  'с',
  'со',
  'для',
  'при',
  'или',
  'ли',
  'не',
  'да',
  'нет',
  'как',
  'что',
  'где',
  'когда',
  'какой',
  'какая',
  'какие',
  'какое',
  'сколько',
  'стоит',
  'цена',
  'цены',
  'стоимость',
  'прайс',
  'можно',
  'нужно',
  'надо',
  'подскажите',
  'скажите',
  'узнать',
  'хочу',
  'есть',
  'вас',
  'вам',
  'меня',
  'это',
  'вы',
  'мы',
  'они',
  'делаете',
  'делают',
  'работаете',
  'работают',
  'авто',
  'машина',
  'машины',
  'автомобиль',
  'автомобиля',
  'здравствуйте',
  'привет',
  'добрый',
  'день',
  'вечер',
  'утро',
  'пожалуйста',
  'подробно',
]);

export function normalizeQuestion(text: string): string {
  return text
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[^a-zа-я0-9\s]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function extractDomainTokens(text: string): string[] {
  const normalized = normalizeQuestion(text);
  if (!normalized) return [];

  const parts = normalized.split(' ');
  const seen = new Set<string>();
  const tokens: string[] = [];

  for (const part of parts) {
    if (part.length < 2) continue;
    if (GENERIC_QUESTION_STOPWORDS.has(part)) continue;
    if (!seen.has(part)) {
      seen.add(part);
      tokens.push(part);
    }
  }

  return tokens;
}

export function extractKeywords(text: string): string[] {
  return extractDomainTokens(text).slice(0, 8);
}

export function stemToken(token: string): string {
  if (token.length >= 7) return token.slice(0, 5);
  if (token.length >= 5) return token.slice(0, 4);
  return token;
}

export function findBestQaMatch(
  question: string,
  entries: QaEntry[]
): { entry: QaEntry; score: number } | null {
  const normalizedQuery = normalizeQuestion(question);
  if (!normalizedQuery || entries.length === 0) return null;

  for (const entry of entries) {
    if (entry.normalizedQuestion === normalizedQuery) {
      return { entry, score: 1 };
    }
  }

  const queryTokens = extractDomainTokens(question);
  if (queryTokens.length === 0) return null;

  const queryStems = Array.from(new Set(queryTokens.map(stemToken)));
  const queryStemSet = new Set(queryStems);

  let best: { entry: QaEntry; score: number } | null = null;

  for (const entry of entries) {
    const questionStems = Array.from(
      new Set(extractDomainTokens(entry.question).map(stemToken))
    );
    const questionStemSet = new Set(questionStems);

    let matchedQuestionStems = 0;
    for (const qStem of queryStems) {
      if (questionStemSet.has(qStem)) {
        matchedQuestionStems += 1;
      }
    }

    let questionScore = 0;
    if (matchedQuestionStems > 0 && questionStems.length > 0) {
      const recall = matchedQuestionStems / queryStems.length;
      const dice =
        (2 * matchedQuestionStems) / (queryStems.length + questionStems.length);
      questionScore = recall * 0.65 + dice * 0.35;
    }

    let bestKeywordScore = 0;
    for (const kw of entry.keywords) {
      const kwStems = Array.from(new Set(extractDomainTokens(kw).map(stemToken)));
      if (kwStems.length === 0) continue;
      const allMatched = kwStems.every((s) => queryStemSet.has(s));
      if (!allMatched) continue;

      const coverage = kwStems.length / queryStems.length;
      if (coverage >= 0.45) {
        const kwScore = 0.5 + 0.5 * coverage;
        if (kwScore > bestKeywordScore) {
          bestKeywordScore = kwScore;
        }
      }
    }

    const score = Math.max(questionScore, bestKeywordScore);

    if (score >= 0.55 && (!best || score > best.score)) {
      best = { entry, score };
    }
  }

  return best;
}
