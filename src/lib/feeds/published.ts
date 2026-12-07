import type { ArchiveComment, ArchivePost, PublishedFeeds } from './contract.ts';
import { FeedValidationError } from './errors.ts';
import { parseCommentsCsv } from './comments.ts';
import { parsePostsCsv } from './posts.ts';

/** Parse both feeds. A comment whose post is missing rejects the whole pair. */
export function parsePublishedFeeds(postsCsv: string, commentsCsv: string): PublishedFeeds {
  const posts = parsePostsCsv(postsCsv);
  const comments = parseCommentsCsv(commentsCsv);
  const postIds = new Set(posts.map((post) => post.id));
  for (const comment of comments) {
    if (!postIds.has(comment.postId)) {
      throw new FeedValidationError(`Comment ${comment.id} references unknown post ${comment.postId}`);
    }
  }
  return { posts, comments };
}

/**
 * Browser and snapshot policy: invalid input keeps the previous valid pair.
 * An empty, header-only pair is valid and replaces the previous pair.
 */
export function refreshFromCsv(
  previous: PublishedFeeds,
  postsCsv: string,
  commentsCsv: string,
): { feeds: PublishedFeeds; replaced: boolean } {
  try {
    return { feeds: parsePublishedFeeds(postsCsv, commentsCsv), replaced: true };
  } catch {
    return { feeds: previous, replaced: false };
  }
}

/** A failed fetch also keeps the previous pair. Both CSVs are read before either is accepted. */
export async function loadLiveFeeds(
  previous: PublishedFeeds,
  fetchPosts: () => Promise<string>,
  fetchComments: () => Promise<string>,
): Promise<{ feeds: PublishedFeeds; replaced: boolean }> {
  try {
    const [postsCsv, commentsCsv] = await Promise.all([fetchPosts(), fetchComments()]);
    return refreshFromCsv(previous, postsCsv, commentsCsv);
  } catch {
    return { feeds: previous, replaced: false };
  }
}

export function sortPosts(posts: ArchivePost[]): ArchivePost[] {
  return [...posts].sort((a, b) => b.postedOn.localeCompare(a.postedOn) || a.id.localeCompare(b.id));
}

export function sortComments(comments: ArchiveComment[]): ArchiveComment[] {
  return [...comments].sort((a, b) => a.postedOn.localeCompare(b.postedOn) || a.id.localeCompare(b.id));
}
