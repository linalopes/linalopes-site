export const personaSlugs = [
  'data-scientist',
  'educator',
  'wearables-expert',
  'mother',
  'artist-in-residence',
  'kinetic-sculptor',
] as const;

export const mediaKinds = ['text', 'image', 'video'] as const;

export const feedCategories = ['projects', 'experiments', 'process', 'life'] as const;

export type PersonaSlug = (typeof personaSlugs)[number];
export type MediaKind = (typeof mediaKinds)[number];
export type FeedCategory = (typeof feedCategories)[number];

export type ArchiveLink = {
  label: string;
  href: string;
};

export type ArchivePost = {
  id: string;
  personaSlug: PersonaSlug;
  kind: MediaKind;
  body: string;
  mediaUrl: string;
  mediaAlt: string;
  postedOn: string;
  category: FeedCategory;
  tags: string[];
  links: ArchiveLink[];
};

export type ArchiveComment = {
  id: string;
  postId: string;
  personaSlug: PersonaSlug;
  body: string;
  postedOn: string;
};

export type PublishedFeeds = {
  posts: ArchivePost[];
  comments: ArchiveComment[];
};

const slugSet = new Set<string>(personaSlugs);
const kindSet = new Set<string>(mediaKinds);
const categorySet = new Set<string>(feedCategories);

export function isPersonaSlug(value: string): value is PersonaSlug {
  return slugSet.has(value);
}

export function isMediaKind(value: string): value is MediaKind {
  return kindSet.has(value);
}

export function isFeedCategory(value: string): value is FeedCategory {
  return categorySet.has(value);
}

/** UUID version 4, the kind crypto.randomUUID() returns. */
export const uuidV4Pattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isUuidV4(value: string): boolean {
  return uuidV4Pattern.test(value);
}
