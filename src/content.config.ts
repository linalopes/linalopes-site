import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { personaStatuses } from './content/persona-fields';

const httpsUrl = z.string().refine((value) => {
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}, 'Use an https URL');

const personas = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/personas' }),
  schema: z.object({
    id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    displayName: z.string().min(1),
    handle: z.string().regex(/^@[A-Za-z0-9][A-Za-z0-9_.-]*$/),
    tagline: z.string(),
    location: z.string().optional(),
    period: z.string().optional(),
    order: z.number().int().nonnegative().default(0),
    avatarUrl: z
      .string()
      .default('')
      .refine((value) => value === '' || value.startsWith('https://'), 'avatarUrl must be https or empty'),
    status: z.enum(personaStatuses),
    projects: z
      .array(
        z.object({
          title: z.string().min(1),
          href: httpsUrl.optional(),
          note: z.string().optional(),
        }),
      )
      .default([]),
    links: z
      .array(
        z.object({
          label: z.string().min(1),
          href: httpsUrl,
        }),
      )
      .default([]),
    interests: z.array(z.string().min(1)).default([]),
    relationships: z
      .array(
        z.object({
          slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
          note: z.string().min(1),
        }),
      )
      .default([]),
  }),
});

export const collections = { personas };
