import { isBlankRow, parseCsvObjects } from './csv.ts';
import { isPersonaSlug, type ArchiveComment } from './contract.ts';
import { FeedValidationError } from './errors.ts';
import { parseFeedTimestamp } from './time.ts';
import { requireUuid } from './values.ts';

export const commentHeaders = ['timestamp', 'comment_id', 'post_id', 'persona', 'comment'] as const;

export function parseCommentsCsv(csv: string): ArchiveComment[] {
  const rows = parseCsvObjects(csv, commentHeaders);
  const seen = new Set<string>();
  const comments: ArchiveComment[] = [];

  rows.forEach((row, index) => {
    if (isBlankRow(row)) return;
    const label = `comments row ${index + 2}`;
    const id = requireUuid(row.comment_id ?? '', `${label} comment_id`);
    if (seen.has(id)) throw new FeedValidationError(`${label} duplicates comment id ${id}`);
    seen.add(id);

    const persona = (row.persona ?? '').trim();
    if (!isPersonaSlug(persona)) throw new FeedValidationError(`${label} has an unknown persona`);

    const body = row.comment ?? '';
    if (!body.trim()) throw new FeedValidationError(`${label} is missing a comment`);

    comments.push({
      id,
      postId: requireUuid(row.post_id ?? '', `${label} post_id`),
      personaSlug: persona,
      body,
      postedOn: parseFeedTimestamp(row.timestamp ?? ''),
    });
  });

  return comments;
}
