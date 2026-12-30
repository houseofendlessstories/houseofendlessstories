import { getCollection, type CollectionEntry } from 'astro:content';
import { ALL_CATEGORIES, type CategoryInfo, type CategorySlug } from '../config/site';

export type StoryEntry = CollectionEntry<'stories'>;
export type HeroSlideEntry = CollectionEntry<'hero'>;
export type GridFrameEntry = CollectionEntry<'grid'>;

/**
 * Checks uniqueness of story slugs across ALL stories (including unpublished drafts)
 * so duplicate slugs always fail the build loudly.
 */
function assertUniqueSlugs(entries: StoryEntry[]): void {
  const seen = new Map<string, string>();
  for (const entry of entries) {
    const existing = seen.get(entry.data.slug);
    if (existing) {
      throw new Error(
        `Duplicate story slug "${entry.data.slug}" found in "${existing}" and "${entry.id}". Every story must have a unique slug.`,
      );
    }
    seen.set(entry.data.slug, entry.id);
  }
}

export async function getAllStories(): Promise<StoryEntry[]> {
  const entries = await getCollection('stories');
  assertUniqueSlugs(entries);
  return [...entries].sort((a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title));
}

export async function getPublishedStories(): Promise<StoryEntry[]> {
  const all = await getAllStories();
  return all.filter((entry) => entry.data.published);
}

export async function getFeaturedStories(): Promise<StoryEntry[]> {
  const published = await getPublishedStories();
  return published.filter((entry) => entry.data.featured);
}

export function getActiveCategories(stories: StoryEntry[]): CategoryInfo[] {
  const present = new Set<CategorySlug>(stories.map((story) => story.data.category));
  return ALL_CATEGORIES.filter((category) => present.has(category.slug));
}

export function getNextStory(stories: StoryEntry[], currentSlug: string): StoryEntry | null {
  if (stories.length <= 1) return null;
  const idx = stories.findIndex((story) => story.data.slug === currentSlug);
  if (idx === -1) return null;
  const next = stories[(idx + 1) % stories.length];
  return next ?? null;
}

export async function getPublishedHeroSlides(): Promise<HeroSlideEntry[]> {
  const slides = await getCollection('hero');
  return slides
    .filter((slide) => slide.data.published)
    .sort((a, b) => a.data.order - b.data.order);
}

export async function getPublishedGridFrames(): Promise<GridFrameEntry[]> {
  const frames = await getCollection('grid');
  return frames
    .filter((frame) => frame.data.published)
    .sort((a, b) => a.data.order - b.data.order);
}

export function formatStoryDate(date: Date | undefined): string | null {
  if (!date) return null;
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}
