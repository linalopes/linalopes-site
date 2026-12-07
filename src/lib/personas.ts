import { getCollection, type CollectionEntry } from 'astro:content';
import { isListedPersona } from '../content/persona-fields';
import commentsSnapshot from '../data/feeds/comments.json';
import postsSnapshot from '../data/feeds/posts.json';
import { resolveDemoFeed, type ResolvedPersona, type ResolvedPost } from './demo-feed';
import type { PublishedFeeds } from './feeds/contract';
import { resolveArchive } from './feeds/resolve';
import { parseCommentsSnapshot, parsePostsSnapshot } from './feeds/snapshot';

export type PersonaEntry = CollectionEntry<'personas'>;

export function toResolvedPersona(entry: PersonaEntry): ResolvedPersona {
  return {
    slug: entry.data.slug,
    displayName: entry.data.displayName,
    handle: entry.data.handle,
    avatarUrl: entry.data.avatarUrl,
    status: entry.data.status,
    tagline: entry.data.tagline,
  };
}

function assertIdentity(entry: PersonaEntry): void {
  if (entry.id !== entry.data.slug || entry.data.id !== entry.data.slug) {
    throw new Error(
      `Persona ${entry.id} must use the same filename, id, and slug. Found id "${entry.data.id}" and slug "${entry.data.slug}".`,
    );
  }
}

/** Personas that have a public route. Drafts stay in the repo and are omitted here. */
export async function loadListedPersonas(): Promise<PersonaEntry[]> {
  const entries = await getCollection('personas');
  for (const entry of entries) assertIdentity(entry);
  return entries
    .filter((entry) => isListedPersona(entry.data.status))
    .sort((a, b) => a.data.order - b.data.order || a.data.slug.localeCompare(b.data.slug));
}

export function loadPublishedFeeds(): PublishedFeeds {
  return {
    posts: parsePostsSnapshot(postsSnapshot),
    comments: parseCommentsSnapshot(commentsSnapshot),
  };
}

/** The public archive. Fixture posts are not included. */
export async function loadArchiveFeed(): Promise<{
  personas: PersonaEntry[];
  posts: ResolvedPost[];
  feeds: PublishedFeeds;
}> {
  const personas = await loadListedPersonas();
  const feeds = loadPublishedFeeds();
  const posts = resolveArchive(feeds, personas.map(toResolvedPersona));
  return { personas, posts, feeds };
}

export async function loadFixtureFeed(): Promise<{ personas: PersonaEntry[]; posts: ResolvedPost[] }> {
  const personas = await loadListedPersonas();
  const posts = resolveDemoFeed(personas.map(toResolvedPersona));
  return { personas, posts };
}
