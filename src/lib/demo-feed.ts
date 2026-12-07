import type { PersonaStatus } from '../content/persona-fields.ts';
import { demoComments, demoPosts, type DemoPostKind } from '../data/fixtures/feed.ts';

export type ResolvedPersona = {
  slug: string;
  displayName: string;
  handle: string;
  avatarUrl: string;
  tagline: string;
  status: PersonaStatus;
};

export type ResolvedComment = {
  id: string;
  body: string;
  postedOn: string;
  persona: ResolvedPersona;
};

export type ResolvedPost = {
  id: string;
  kind: DemoPostKind;
  body: string;
  mediaUrl: string;
  mediaAlt: string;
  postedOn: string;
  category: string;
  tags: string[];
  links: { label: string; href: string }[];
  persona: ResolvedPersona;
  comments: ResolvedComment[];
};

/** Join fixture posts to listed personas. Throws if a fixture points at a missing profile. */
export function resolveDemoFeed(personas: ResolvedPersona[]): ResolvedPost[] {
  const bySlug = new Map(personas.map((persona) => [persona.slug, persona]));
  const postIds = new Set<string>();

  for (const post of demoPosts) {
    if (postIds.has(post.id)) {
      throw new Error(`Duplicate fixture post id: ${post.id}`);
    }
    postIds.add(post.id);
    if (!bySlug.has(post.personaSlug)) {
      throw new Error(`Fixture post ${post.id} references unknown persona ${post.personaSlug}`);
    }
  }

  const commentIds = new Set<string>();
  for (const comment of demoComments) {
    if (commentIds.has(comment.id)) {
      throw new Error(`Duplicate fixture comment id: ${comment.id}`);
    }
    commentIds.add(comment.id);
    if (!postIds.has(comment.postId)) {
      throw new Error(`Fixture comment ${comment.id} references unknown post ${comment.postId}`);
    }
    if (!bySlug.has(comment.personaSlug)) {
      throw new Error(`Fixture comment ${comment.id} references unknown persona ${comment.personaSlug}`);
    }
  }

  return demoPosts.map((post) => ({
    id: post.id,
    kind: post.kind,
    body: post.body,
    mediaUrl: post.mediaUrl,
    mediaAlt: post.mediaAlt,
    postedOn: post.postedOn,
    category: post.category,
    tags: post.tags,
    links: post.links,
    persona: bySlug.get(post.personaSlug) as ResolvedPersona,
    comments: demoComments
      .filter((comment) => comment.postId === post.id)
      .map((comment) => ({
        id: comment.id,
        body: comment.body,
        postedOn: comment.postedOn,
        persona: bySlug.get(comment.personaSlug) as ResolvedPersona,
      })),
  }));
}
