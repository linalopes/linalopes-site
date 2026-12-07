import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ArchiveComment, ArchivePost } from './contract.ts';
import { isFeedCategory, isMediaKind, isPersonaSlug, isUuidV4 } from './contract.ts';
import { FeedValidationError } from './errors.ts';

export const feedsDirectory = join(process.cwd(), 'src/data/feeds');

export type FeedSnapshot<T> = {
  feed: 'posts' | 'comments';
  fetchedAt: string;
  sourceUrl: string;
  itemCount: number;
  items: T[];
};

function isObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object';
}

function requireString(item: Record<string, unknown>, key: string, label: string): string {
  const value = item[key];
  if (typeof value !== 'string') throw new FeedValidationError(`${label} is missing ${key}`);
  return value;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((entry) => typeof entry === 'string');
}

function assertShell(raw: unknown, feed: 'posts' | 'comments'): { items: unknown[] } {
  if (!isObject(raw)) throw new FeedValidationError(`${feed} snapshot is not an object`);
  if (raw.feed !== feed) throw new FeedValidationError(`${feed} snapshot has the wrong feed id`);
  if (typeof raw.fetchedAt !== 'string' || Number.isNaN(Date.parse(raw.fetchedAt))) {
    throw new FeedValidationError(`${feed} snapshot has an invalid fetchedAt`);
  }
  if (typeof raw.sourceUrl !== 'string' || !raw.sourceUrl.startsWith('https://')) {
    throw new FeedValidationError(`${feed} snapshot has an invalid sourceUrl`);
  }
  if (!Array.isArray(raw.items)) throw new FeedValidationError(`${feed} snapshot items must be an array`);
  return { items: raw.items };
}

export function parsePostsSnapshot(raw: unknown): ArchivePost[] {
  const snapshot = assertShell(raw, 'posts');
  return snapshot.items.map((item, index) => {
    if (!isObject(item)) throw new FeedValidationError(`posts snapshot item ${index} is invalid`);
    const label = `posts snapshot item ${index}`;
    const id = requireString(item, 'id', label);
    const personaSlug = requireString(item, 'personaSlug', label);
    const kind = requireString(item, 'kind', label);
    const category = requireString(item, 'category', label);
    if (!isUuidV4(id) || !isPersonaSlug(personaSlug) || !isMediaKind(kind) || !isFeedCategory(category)) {
      throw new FeedValidationError(`${label} has an invalid field`);
    }
    if (!isStringArray(item.tags)) throw new FeedValidationError(`${label} has invalid tags`);
    if (!Array.isArray(item.links)) throw new FeedValidationError(`${label} has invalid links`);
    return {
      id,
      personaSlug,
      kind,
      body: requireString(item, 'body', label),
      mediaUrl: requireString(item, 'mediaUrl', label),
      mediaAlt: requireString(item, 'mediaAlt', label),
      postedOn: requireString(item, 'postedOn', label),
      category,
      tags: item.tags,
      links: item.links.map((link: unknown) => {
        if (!isObject(link)) throw new FeedValidationError(`${label} has an invalid link`);
        return { label: requireString(link, 'label', label), href: requireString(link, 'href', label) };
      }),
    };
  });
}

export function parseCommentsSnapshot(raw: unknown): ArchiveComment[] {
  const snapshot = assertShell(raw, 'comments');
  return snapshot.items.map((item, index) => {
    if (!isObject(item)) throw new FeedValidationError(`comments snapshot item ${index} is invalid`);
    const label = `comments snapshot item ${index}`;
    const id = requireString(item, 'id', label);
    const postId = requireString(item, 'postId', label);
    const personaSlug = requireString(item, 'personaSlug', label);
    if (!isUuidV4(id) || !isUuidV4(postId) || !isPersonaSlug(personaSlug)) {
      throw new FeedValidationError(`${label} has an invalid field`);
    }
    return {
      id,
      postId,
      personaSlug,
      body: requireString(item, 'body', label),
      postedOn: requireString(item, 'postedOn', label),
    };
  });
}

export function readSnapshot(name: 'posts' | 'comments'): unknown {
  const text = readFileSync(join(feedsDirectory, `${name}.json`), 'utf8');
  return JSON.parse(text) as unknown;
}

function snapshotText<T>(snapshot: FeedSnapshot<T>): string {
  return `${JSON.stringify(snapshot, null, 2)}\n`;
}

/**
 * Replace posts.json and comments.json together.
 * Both temporary files are written before either live file moves.
 * A failure while swapping restores the previous pair.
 */
export function writeSnapshotPair(posts: FeedSnapshot<ArchivePost>, comments: FeedSnapshot<ArchiveComment>): void {
  mkdirSync(feedsDirectory, { recursive: true });
  const postsPath = join(feedsDirectory, 'posts.json');
  const commentsPath = join(feedsDirectory, 'comments.json');
  const postsTemp = `${postsPath}.${process.pid}.tmp`;
  const commentsTemp = `${commentsPath}.${process.pid}.tmp`;
  const postsBak = `${postsPath}.${process.pid}.bak`;
  const commentsBak = `${commentsPath}.${process.pid}.bak`;
  writeFileSync(postsTemp, snapshotText(posts), 'utf8');
  writeFileSync(commentsTemp, snapshotText(comments), 'utf8');

  const restore = (backup: string, target: string) => {
    if (!existsSync(backup)) return;
    if (existsSync(target)) rmSync(target);
    renameSync(backup, target);
  };

  if (existsSync(postsPath)) renameSync(postsPath, postsBak);
  if (existsSync(commentsPath)) renameSync(commentsPath, commentsBak);
  try {
    renameSync(postsTemp, postsPath);
    renameSync(commentsTemp, commentsPath);
  } catch (error) {
    restore(postsBak, postsPath);
    restore(commentsBak, commentsPath);
    rmSync(postsTemp, { force: true });
    rmSync(commentsTemp, { force: true });
    throw error;
  }
  rmSync(postsBak, { force: true });
  rmSync(commentsBak, { force: true });
}

export function createSnapshot<T>(
  feed: 'posts' | 'comments',
  sourceUrl: string,
  items: T[],
  fetchedAt = new Date().toISOString(),
): FeedSnapshot<T> {
  return { feed, fetchedAt, sourceUrl, itemCount: items.length, items };
}
