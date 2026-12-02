export function formatUzs(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return `${safe.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} сум`;
}

export function extractUzDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('998')) {
    return digits.slice(0, 12);
  }
  if (digits.length <= 9) {
    return `998${digits}`.slice(0, 12);
  }
  return `998${digits.slice(-9)}`.slice(0, 12);
}

export function formatUzPhoneInput(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';

  const local = digits.startsWith('998') ? digits.slice(3, 12) : digits.slice(0, 9);
  if (!local) return '+998';

  const p1 = local.slice(0, 2);
  const p2 = local.slice(2, 5);
  const p3 = local.slice(5, 7);
  const p4 = local.slice(7, 9);

  let out = '+998';
  if (p1) out += ` (${p1}`;
  if (p1.length === 2) out += ')';
  if (p2) out += ` ${p2}`;
  if (p3) out += `-${p3}`;
  if (p4) out += `-${p4}`;
  return out;
}

export function normalizeUzPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  const local = digits.startsWith('998') ? digits.slice(3, 12) : digits.slice(0, 9);
  return `+998${local}`;
}

export function isValidUzPhone(raw: string): boolean {
  const digits = raw.replace(/\D/g, '');
  const local = digits.startsWith('998') ? digits.slice(3) : digits;
  return /^\d{9}$/.test(local);
}
