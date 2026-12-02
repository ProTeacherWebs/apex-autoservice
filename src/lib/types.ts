import { z } from 'zod';
import { isValidUzPhone } from './format';

export const ServiceCategorySchema = z.enum([
  'Диагностика',
  'Двигатель и ТО',
  'Подвеска и тормоза',
  'Детейлинг',
]);

export type ServiceCategory = z.infer<typeof ServiceCategorySchema>;

export const BrandInfoSchema = z.object({
  name: z.string().min(2),
  tagline: z.string().min(2),
  phone: z.string().refine(isValidUzPhone, 'Укажите номер в формате +998 (XX) XXX-XX-XX'),
  email: z.string().email(),
  address: z.string().min(4),
  workingHours: z.string().min(3),
  freeBays: z.number().int().min(0).max(50),
  totalBays: z.number().int().min(1).max(50),
});

export const HeroContentSchema = z.object({
  eyebrow: z.string().max(80),
  headline: z.string().min(6),
  subtext: z.string().min(10),
  primaryCta: z.string().min(2),
  secondaryCta: z.string().min(2),
  imageUrl: z.string().min(1),
});

export const StatItemSchema = z.object({
  id: z.string().min(1),
  value: z.number(),
  suffix: z.string(),
  label: z.string().min(2),
  detail: z.string().min(2),
});

export const ServiceItemSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(3),
  category: ServiceCategorySchema,
  priceFromUzs: z.number().int().min(0),
  duration: z.string().min(2),
  summary: z.string().min(6),
  badge: z.string().optional(),
  featured: z.boolean().optional(),
  imageUrl: z.string().optional(),
});

export const ProcessStepSchema = z.object({
  id: z.string().min(1),
  stepNumber: z.string().min(1),
  title: z.string().min(2),
  description: z.string().min(6),
  duration: z.string().min(2),
});

export const ReviewItemSchema = z.object({
  id: z.string().min(1),
  author: z.string().min(2),
  car: z.string().min(2),
  rating: z.number().int().min(1).max(5),
  text: z.string().min(8),
  serviceDone: z.string().min(2),
  date: z.string().min(2),
});

export const SiteContentSchema = z.object({
  brand: BrandInfoSchema,
  hero: HeroContentSchema,
  stats: z.array(StatItemSchema).min(1),
  services: z.array(ServiceItemSchema).min(1),
  processSteps: z.array(ProcessStepSchema).min(1),
  reviews: z.array(ReviewItemSchema).min(1),
});

export type BrandInfo = z.infer<typeof BrandInfoSchema>;
export type HeroContent = z.infer<typeof HeroContentSchema>;
export type StatItem = z.infer<typeof StatItemSchema>;
export type ServiceItem = z.infer<typeof ServiceItemSchema>;
export type ProcessStep = z.infer<typeof ProcessStepSchema>;
export type ReviewItem = z.infer<typeof ReviewItemSchema>;
export type SiteContent = z.infer<typeof SiteContentSchema>;

export interface QaEntry {
  id: string;
  question: string;
  normalizedQuestion: string;
  keywords: string[];
  answer: string;
  source: 'admin' | 'ai';
  hits: number;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  sessionId: string;
  role: 'user' | 'assistant';
  content: string;
  source: 'user' | 'kb' | 'ai' | 'admin_edited';
  qaEntryId: string | null;
  edited: boolean;
  createdAt: string;
  updatedAt: string;
}

export const CreateBookingSchema = z.object({
  customerName: z.string().trim().min(2, 'Введите ваше имя (минимум 2 символа)'),
  phone: z
    .string()
    .trim()
    .refine(isValidUzPhone, 'Введите корректный номер Узбекистана: +998 (XX) XXX-XX-XX'),
  carModel: z.string().trim().min(2, 'Укажите марку и модель автомобиля'),
  serviceTitle: z.string().trim().min(2, 'Выберите услугу'),
  preferredDate: z.string().trim().min(4, 'Укажите желаемую дату визита'),
  comment: z.string().trim().max(1000).optional().default(''),
  source: z.enum(['web', 'telegram_mini_app']).optional().default('web'),
  telegramUserId: z.string().optional(),
  telegramUsername: z.string().optional(),
});

export type CreateBookingInput = z.infer<typeof CreateBookingSchema>;

export interface Booking {
  id: string;
  customerName: string;
  phone: string;
  carModel: string;
  serviceTitle: string;
  preferredDate: string;
  comment: string;
  source: 'web' | 'telegram_mini_app';
  telegramSent: boolean;
  telegramMessageId: string | null;
  telegramError: string | null;
  status: 'new' | 'confirmed' | 'done' | 'cancelled';
  createdAt: string;
}
