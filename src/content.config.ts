import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const categoryEnum = z.enum([
  'birthday',
  'graduation',
  'house-warming',
  'baby-shower',
  'gender-reveal',
  'fashion',
  'maternity',
  'proposal',
]);

const slugSchema = z
  .string()
  .min(1, 'Slug is required.')
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase letters, numbers, and hyphens only.');

const stories = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/stories' }),
  schema: ({ image }) =>
    z.object({
      title: z.string().trim().min(1, 'Story title is required.'),
      slug: slugSchema,
      category: categoryEnum,
      city: z.string().trim().min(1, 'City or metro area is required.'),
      date: z.coerce.date().optional(),
      hook: z.string().trim().min(1, 'A one-sentence hook is required.'),
      cover: z.object({
        src: image(),
        alt: z.string().trim().min(1, 'Cover image alt text is required.'),
        focalPoint: z
          .object({
            x: z.number().min(0).max(100),
            y: z.number().min(0).max(100),
          })
          .default({ x: 50, y: 50 }),
      }),
      photos: z
        .array(
          z.object({
            src: image(),
            alt: z.string().trim().min(1, 'Every photo requires non-empty alt text.'),
            caption: z.string().trim().optional(),
            presentation: z.enum(['editorial', 'letterbox', 'feature']).optional(),
          }),
        )
        .min(1, 'Each story must contain at least one photo.'),
      testimonial: z
        .object({
          quote: z.string().trim().min(1),
          author: z.string().trim().min(1),
          context: z.string().trim().optional(),
        })
        .optional(),
      featured: z.boolean().default(false),
      order: z.number().int().default(0),
      published: z.boolean().default(false),
    }),
});

const hero = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/hero' }),
  schema: ({ image }) =>
    z.object({
      headline: z.string().trim().min(1, 'Slide headline is required.'),
      subtext: z.string().trim().optional(),
      image: image(),
      mobileImage: image().optional(),
      companionImage: image().optional(),
      companionAlt: z.string().trim().min(1).optional(),
      layout: z.enum(['full', 'diptych', 'portrait']).default('full'),
      fit: z.enum(['cover', 'contain']).default('cover'),
      alt: z.string().trim().min(1, 'Slide alt text is required.'),
      focalPoint: z
        .object({
          x: z.number().min(0).max(100),
          y: z.number().min(0).max(100),
        })
        .default({ x: 50, y: 50 }),
      storySlug: slugSchema.optional(),
      isDraftCopy: z.boolean().default(true),
      order: z.number().int().default(0),
      published: z.boolean().default(false),
    }),
});

const grid = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/grid' }),
  schema: ({ image }) =>
    z.object({
      image: image(),
      alt: z.string().trim().min(1, 'Grid frame alt text is required.'),
      focalPoint: z
        .object({
          x: z.number().min(0).max(100),
          y: z.number().min(0).max(100),
        })
        .default({ x: 50, y: 40 }),
      storySlug: slugSchema.optional(),
      order: z.number().int().default(0),
      published: z.boolean().default(true),
    }),
});

export const collections = { stories, hero, grid };
