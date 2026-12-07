import type { PersonaStatus } from '../../content/persona-fields.ts';
import type { ResolvedPersona, ResolvedPost } from '../demo-feed.ts';
import type { ArchiveComment, ArchivePost, PublishedFeeds } from './contract.ts';
import { FeedValidationError } from './errors.ts';
import { sortComments, sortPosts } from './published.ts';

export function resolveArchive(feeds: PublishedFeeds, personas: ResolvedPersona[]): ResolvedPost[] {
  const bySlug = new Map(personas.map((persona) => [persona.slug, persona]));
  const personaFor = (slug: string, label: string): ResolvedPersona => {
    const persona = bySlug.get(slug);
    if (!persona) throw new FeedValidationError(`${label} references unknown persona ${slug}`);
    return persona;
  };

  const commentsByPost = new Map<string, ArchiveComment[]>();
  for (const comment of sortComments(feeds.comments)) {
    const list = commentsByPost.get(comment.postId) ?? [];
    list.push(comment);
    commentsByPost.set(comment.postId, list);
  }

  return sortPosts(feeds.posts).map((post) => ({
    id: post.id,
    kind: post.kind,
    body: post.body,
    mediaUrl: post.mediaUrl,
    mediaAlt: post.mediaAlt,
    postedOn: post.postedOn,
    category: post.category,
    tags: post.tags,
    links: post.links,
    persona: personaFor(post.personaSlug, `Post ${post.id}`),
    comments: (commentsByPost.get(post.id) ?? []).map((comment) => ({
      id: comment.id,
      body: comment.body,
      postedOn: comment.postedOn,
      persona: personaFor(comment.personaSlug, `Comment ${comment.id}`),
    })),
  }));
}

export function postsForPersona(posts: ResolvedPost[], slug: string): ResolvedPost[] {
  return posts.filter((post) => post.persona.slug === slug);
}

export type { ArchivePost, ArchiveComment, PersonaStatus };
