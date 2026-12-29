export type CategorySlug =
  | 'birthday'
  | 'graduation'
  | 'house-warming'
  | 'baby-shower'
  | 'gender-reveal'
  | 'fashion'
  | 'maternity'
  | 'proposal';

export interface CategoryInfo {
  readonly slug: CategorySlug;
  readonly label: string;
  readonly shortLabel: string;
  readonly bookingDescription: string;
}

/**
 * Single source of truth for the public site URL.
 * Replace this staging placeholder with the live domain (e.g. https://houseofendlessstories.com)
 * so moving to a custom domain is a one-line change.
 */
export const SITE_URL = 'https://TODO-DOMAIN.houseofendlessstories.workers.dev';

export const SITE = {
  name: 'House of Endless Stories',
  tagline: 'Event and portrait photography in San Antonio and Austin',
  description:
    'Editorial event and portrait photography in San Antonio, Austin, and Central Texas — birthdays, graduations, house warmings, baby showers, gender reveals, and fashion.',
  serviceAreas: ['San Antonio, TX', 'Austin, TX', 'Central TX'] as const,
  contact: {
    /** Display format for Austin/San Antonio local dialing */
    phoneDisplay: '945-214-4051',
    /** 10 US digits only — used for tel:+1XXXXXXXXXX and https://wa.me/1XXXXXXXXXX */
    phoneDigits: '9452144051',
    email: 'houseofendlessstories@gmail.com',
    /** Flagged placeholder until confirmed — blocks production `npm run build` */
    instagramHandle: 'TODO_INSTAGRAM_HANDLE',
    instagramUrl: 'TODO_INSTAGRAM_URL',
  },
  /** Temporary About draft — flagged in CONTENT_TODO.md until replaced */
  aboutDraft:
    'House of Endless Stories documents family milestones and portrait sessions across San Antonio, Austin, and Central Texas. We keep sessions calm, unhurried, and true to the room—focusing on natural light, candid warmth, and clean framing that preserves every vertical and horizontal detail.',
  /** Flagged temporary placeholder testimonials until final client reviews are pasted */
  testimonials: [
    {
      quote:
        'Placeholder review — felt calm and unhurried from start to finish, and the candid moments between family members looked natural rather than posed.',
      author: 'Client placeholder',
      context: 'Baby Shower, Austin, TX',
      isPlaceholder: true,
    },
    {
      quote:
        'Placeholder review — easy direction on location, clean lighting, and galleries that actually framed full-length shots properly on mobile.',
      author: 'Client placeholder',
      context: 'Graduation Portraits, San Antonio, TX',
      isPlaceholder: true,
    },
    {
      quote:
        'Placeholder review — captured the warmth of the room without getting in the way of guests, with fast delivery and zero clutter.',
      author: 'Client placeholder',
      context: 'House Warming / Birthday, Central TX',
      isPlaceholder: true,
    },
  ],
} as const;

/**
 * All services always appear in the booking flow and "What we photograph" section.
 * Gallery filter buttons are generated ONLY for categories that have at least one
 * published story.
 */
export const CATEGORIES: readonly CategoryInfo[] = [
  {
    slug: 'birthday',
    label: 'Birthdays',
    shortLabel: 'Birthdays',
    bookingDescription: 'Quiet family moments, cake tables, laughter, and milestones as they unfold.',
  },
  {
    slug: 'graduation',
    label: 'Graduation photos',
    shortLabel: 'Graduations',
    bookingDescription: 'Unrushed on-location portraits with clean framing for full-length gowns and group frames.',
  },
  {
    slug: 'house-warming',
    label: 'House warmings',
    shortLabel: 'House warmings',
    bookingDescription: 'Ceremonies, elders, incense, and the first family chapter inside a new home.',
  },
  {
    slug: 'baby-shower',
    label: 'Baby showers',
    shortLabel: 'Baby showers',
    bookingDescription: 'Calm, documentary coverage of loved ones gathered ahead of a new arrival.',
  },
  {
    slug: 'gender-reveal',
    label: 'Gender reveals',
    shortLabel: 'Gender reveals',
    bookingDescription: 'Unscripted reactions, joyful chaos, and every candid frame in between.',
  },
  {
    slug: 'fashion',
    label: 'Fashion',
    shortLabel: 'Fashion',
    bookingDescription: 'Editorial portrait direction with natural movement, texture, and honest color.',
  },
] as const;

const EXTRA_CATEGORIES: readonly CategoryInfo[] = [
  {
    slug: 'maternity',
    label: 'Maternity',
    shortLabel: 'Maternity',
    bookingDescription: 'Quiet outdoor and studio maternity portraits capturing the season before arrival.',
  },
  {
    slug: 'proposal',
    label: 'Proposals',
    shortLabel: 'Proposals',
    bookingDescription: 'Discreet, unscripted coverage of the moment you ask and the portraits that follow.',
  },
] as const;

export const ALL_CATEGORIES: readonly CategoryInfo[] = [...CATEGORIES, ...EXTRA_CATEGORIES];

export const CATEGORY_MAP: Record<CategorySlug, CategoryInfo> = Object.fromEntries(
  ALL_CATEGORIES.map((category) => [category.slug, category]),
) as Record<CategorySlug, CategoryInfo>;

const PLACEHOLDER_PATTERN = /\bTODO\b|TODO_|\[[A-Z0-9\s_-]+\]|example\.com|example\.workers\.dev/i;

export interface PlaceholderIssue {
  field: string;
  value: string;
}

/**
 * Returns any unconfirmed placeholder settings that must be replaced
 * before a production deploy.
 */
export function findConfigPlaceholders(): PlaceholderIssue[] {
  const candidates: Array<[string, string]> = [
    ['SITE_URL', SITE_URL],
    ['SITE.contact.phoneDisplay', SITE.contact.phoneDisplay],
    ['SITE.contact.phoneDigits', SITE.contact.phoneDigits],
    ['SITE.contact.email', SITE.contact.email],
    ['SITE.contact.instagramHandle', SITE.contact.instagramHandle],
    ['SITE.contact.instagramUrl', SITE.contact.instagramUrl],
  ];

  const issues: PlaceholderIssue[] = [];
  for (const [field, value] of candidates) {
    if (!value.trim() || PLACEHOLDER_PATTERN.test(value)) {
      issues.push({ field, value });
    }
  }

  if (!/^\d{10}$/.test(SITE.contact.phoneDigits)) {
    issues.push({
      field: 'SITE.contact.phoneDigits (must be exactly 10 US digits)',
      value: SITE.contact.phoneDigits,
    });
  }

  if (!SITE.contact.instagramUrl.startsWith('https://')) {
    issues.push({
      field: 'SITE.contact.instagramUrl (must start with https://)',
      value: SITE.contact.instagramUrl,
    });
  }

  try {
    const parsed = new URL(SITE_URL);
    if (parsed.protocol !== 'https:') {
      issues.push({ field: 'SITE_URL (must use https://)', value: SITE_URL });
    }
  } catch {
    issues.push({ field: 'SITE_URL (invalid URL)', value: SITE_URL });
  }

  return issues;
}
