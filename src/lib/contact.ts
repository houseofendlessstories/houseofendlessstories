import { SITE } from '../config/site';

function assertTenDigitUsPhone(digits: string): string {
  if (!/^\d{10}$/.test(digits)) {
    throw new Error(
      `Invalid phoneDigits "${digits}": expected exactly 10 US digits with no "+", spaces, or dashes.`,
    );
  }
  return digits;
}

/**
 * Exact WhatsApp format: https://wa.me/1XXXXXXXXXX
 * Country code 1, digits only, no "+", spaces, or dashes.
 */
export function buildWhatsAppUrl(message?: string): string {
  const digits = assertTenDigitUsPhone(SITE.contact.phoneDigits);
  const base = `https://wa.me/1${digits}`;
  if (!message || !message.trim()) {
    return base;
  }
  return `${base}?text=${encodeURIComponent(message.trim())}`;
}

/**
 * Exact phone link format: tel:+1XXXXXXXXXX
 */
export function buildTelUrl(): string {
  const digits = assertTenDigitUsPhone(SITE.contact.phoneDigits);
  return `tel:+1${digits}`;
}

/**
 * Standard mailto: link with optional URL-encoded subject and body.
 */
export function buildMailtoUrl(subject?: string, body?: string): string {
  const base = `mailto:${SITE.contact.email}`;
  const params: string[] = [];
  if (subject && subject.trim()) {
    params.push(`subject=${encodeURIComponent(subject.trim())}`);
  }
  if (body && body.trim()) {
    params.push(`body=${encodeURIComponent(body.trim())}`);
  }
  return params.length > 0 ? `${base}?${params.join('&')}` : base;
}

/**
 * Instagram Direct Message link: https://ig.me/m/<handle>
 * Returns null while the handle is still a flagged placeholder.
 */
export function buildInstagramDmUrl(): string | null {
  const raw = SITE.contact.instagramHandle.trim().replace(/^@/, '');
  if (!raw || /TODO/i.test(raw)) {
    return null;
  }
  return `https://ig.me/m/${encodeURIComponent(raw)}`;
}

export interface BookingInquiry {
  eventType?: string;
  date?: string;
  city?: string;
  note?: string;
}

export function formatBookingMessage(inquiry: BookingInquiry): string {
  const lines = ['Hi House of Endless Stories, I would like to check availability.'];
  if (inquiry.eventType?.trim()) {
    lines.push(`Event type: ${inquiry.eventType.trim()}`);
  }
  if (inquiry.date?.trim()) {
    lines.push(`Preferred date: ${inquiry.date.trim()}`);
  }
  if (inquiry.city?.trim()) {
    lines.push(`City / area: ${inquiry.city.trim()}`);
  }
  if (inquiry.note?.trim()) {
    lines.push(`Details: ${inquiry.note.trim()}`);
  }
  return lines.join('\n');
}
