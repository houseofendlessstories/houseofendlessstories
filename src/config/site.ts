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
 * Replace this workers.dev URL with a custom domain (e.g. https://houseofendlessstories.com)
 * whenever ready so moving to a custom domain is a one-line change.
 */
export const SITE_URL = 'https://houseofendlessstories.houseofendlessstories.workers.dev';

export const SITE = {
  name: 'House of Endless Stories',
  tagline: 'Event and portrait photography in San Antonio and Austin',
  description:
    'Family milestones and portraits captured with warmth, honesty, and an editorial eye across San Antonio, Austin, and nearby Central Texas.',
  serviceAreas: ['San Antonio, TX', 'Austin, TX', 'Central TX'] as const,
  serviceAreaLine: 'Serving San Antonio, Austin, and nearby Central Texas.',
  contact: {
    /** Display format for San Antonio / Austin dialing */
    phoneDisplay: '945-214-4051',
    /** 10 US digits only — used for tel:+1XXXXXXXXXX and https://wa.me/1XXXXXXXXXX */
    phoneDigits: '9452144051',
    email: 'houseofendlessstories@gmail.com',
    instagramHandle: 'house.of.endless.stories',
    instagramUrl: 'https://www.instagram.com/house.of.endless.stories',
  },
  aboutHeading: 'About the studio',
  framesHeading: 'Frames we love',
  servicesHeading: 'What we photograph?',
  footerQuote: 'Moments worth coming back to.',
  aboutSubline:
    'Family milestones and portraits, captured with warmth, honesty, and an editorial eye.',
  aboutBody:
    'From joyful celebrations to quieter family moments, we photograph the people, details, and feelings that make each gathering yours.',
  testimonials: [
    {
      quote:
        "We hardly noticed the camera was there. The photographs brought back so many little moments from the day that we didn't even realize were happening.",
      author: 'Birthday family',
      context: 'Austin',
    },
    {
      quote:
        'The photographs felt so much like us. They captured the excitement, the people, and all the little moments we wanted to remember from graduation.',
      author: 'Graduation family',
      context: 'San Antonio',
    },
    {
      quote:
        "Our housewarming meant so much to our family, and having those traditions captured so beautifully is something we'll treasure for years.",
      author: 'Housewarming family',
      context: 'Central Texas',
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
    bookingDescription: 'Little celebrations, big feelings, and all the moments in between.',
  },
  {
    slug: 'graduation',
    label: 'Graduation portraits',
    shortLabel: 'Graduations',
    bookingDescription: 'Thoughtful portraits that capture the pride, personality, and beginning of something new.',
  },
  {
    slug: 'house-warming',
    label: 'House warmings',
    shortLabel: 'House warmings',
    bookingDescription: 'Family traditions, meaningful rituals, and the first memories of a new home.',
  },
  {
    slug: 'baby-shower',
    label: 'Baby showers',
    shortLabel: 'Baby showers',
    bookingDescription: 'The anticipation, familiar faces, and joy of welcoming someone new.',
  },
  {
    slug: 'gender-reveal',
    label: 'Gender reveals',
    shortLabel: 'Gender reveals',
    bookingDescription: 'Unscripted reactions, happy surprises, and a moment everyone will remember.',
  },
  {
    slug: 'fashion',
    label: 'Fashion portraits',
    shortLabel: 'Fashion',
    bookingDescription: 'Personal style, quiet confidence, and portraits that feel entirely your own.',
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
