import { isBlankRow, parseCsvObjects } from './csv.ts';
import {
  isFeedCategory,
  isMediaKind,
  isPersonaSlug,
  type ArchivePost,
} from './contract.ts';
import { FeedValidationError } from './errors.ts';
import { parseFeedTimestamp } from './time.ts';
import { requireHttps, requireUuid } from './values.ts';

export const postHeaders = [
  'timestamp',
  'post_id',
  'persona',
  'caption',
  'media_type',
  'media_url',
  'media_alt',
  'category',
  'tags',
  'project_url',
] as const;

export function parsePostsCsv(csv: string): ArchivePost[] {
  const rows = parseCsvObjects(csv, postHeaders);
  const seen = new Set<string>();
  const posts: ArchivePost[] = [];

  rows.forEach((row, index) => {
    if (isBlankRow(row)) return;
    const label = `posts row ${index + 2}`;
    const id = requireUuid(row.post_id ?? '', `${label} post_id`);
    if (seen.has(id)) throw new FeedValidationError(`${label} duplicates post id ${id}`);
    seen.add(id);

    const persona = (row.persona ?? '').trim();
    if (!isPersonaSlug(persona)) throw new FeedValidationError(`${label} has an unknown persona`);

    const kind = (row.media_type ?? '').trim();
    if (!isMediaKind(kind)) throw new FeedValidationError(`${label} has an unknown media type`);

    const category = (row.category ?? '').trim();
    if (!isFeedCategory(category)) throw new FeedValidationError(`${label} has an unknown category`);

    const body = row.caption ?? '';
    if (!body.trim()) throw new FeedValidationError(`${label} is missing a caption`);

    const mediaUrl = (row.media_url ?? '').trim();
    const mediaAlt = (row.media_alt ?? '').trim();
    if (kind === 'text') {
      if (mediaUrl) throw new FeedValidationError(`${label} is text and must not include media_url`);
    } else {
      if (!mediaUrl) throw new FeedValidationError(`${label} is missing media_url`);
      requireHttps(mediaUrl, `${label} media_url`);
      if (!mediaAlt) throw new FeedValidationError(`${label} is missing media_alt`);
    }

    const projectUrl = (row.project_url ?? '').trim();
    if (projectUrl) requireHttps(projectUrl, `${label} project_url`);

    posts.push({
      id,
      personaSlug: persona,
      kind,
      body,
      mediaUrl,
      mediaAlt,
      postedOn: parseFeedTimestamp(row.timestamp ?? ''),
      category,
      tags: (row.tags ?? '')
        .split(',')
        .map((tag) => tag.trim())
        .filter((tag) => tag.length > 0),
      links: projectUrl ? [{ label: 'Related project', href: projectUrl }] : [],
    });
  });

  return posts;
}
