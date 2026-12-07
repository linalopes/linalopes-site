/**
 * Design-fixture posts for the social layout.
 * The lines follow the approved comp so the conversation can be reviewed.
 * They are not the archive, and the ids are not a permanent post-id contract.
 */

export type DemoPostKind = 'text' | 'image' | 'video';

export type FeedCategory = 'projects' | 'experiments' | 'process' | 'life';

export type DemoPostLink = {
  label: string;
  href: string;
};

export type DemoPost = {
  id: string;
  personaSlug: string;
  kind: DemoPostKind;
  body: string;
  mediaUrl: string;
  mediaAlt: string;
  postedOn: string;
  category: FeedCategory;
  tags: string[];
  links: DemoPostLink[];
};

export type DemoComment = {
  id: string;
  postId: string;
  personaSlug: string;
  body: string;
  postedOn: string;
};

export const feedCategories = ['projects', 'experiments', 'process', 'life'] as const;

export const demoPosts: DemoPost[] = [
  {
    id: 'fixture-post-video',
    personaSlug: 'artist-in-residence',
    kind: 'video',
    body: 'First tests with the new spool mechanism. It moves, but not like I expected. Maybe it’s feeling something?',
    mediaUrl: '',
    mediaAlt: 'Placeholder video frame of pink spools. Not a photograph of the work, and no video file is stored.',
    postedOn: '2026-12-07',
    category: 'process',
    tags: ['paris', 'mechanism', 'process'],
    links: [],
  },
  {
    id: 'fixture-post-image',
    personaSlug: 'data-scientist',
    kind: 'image',
    body: 'Collected some heart rate and skin conductance data during the kinetic tests. The machine was not the only one excited.',
    mediaUrl: 'fixtures/trace.svg',
    mediaAlt: 'Placeholder trace graphic. Not a measurement and not a photograph.',
    postedOn: '2026-12-06',
    category: 'experiments',
    tags: [],
    links: [],
  },
  {
    id: 'fixture-post-text',
    personaSlug: 'educator',
    kind: 'text',
    body: 'Fixture text post. No image is attached, so a caption can stand on its own.',
    mediaUrl: '',
    mediaAlt: '',
    postedOn: '2026-12-05',
    category: 'life',
    tags: [],
    links: [],
  },
];

export const demoComments: DemoComment[] = [
  {
    id: 'fixture-comment-kinetic',
    postId: 'fixture-post-video',
    personaSlug: 'kinetic-sculptor',
    body: 'Have you checked the friction in the axis?',
    postedOn: '2026-12-07',
  },
  {
    id: 'fixture-comment-wearables',
    postId: 'fixture-post-video',
    personaSlug: 'wearables-expert',
    body: 'This could work with a soft actuator. Want to try it in fabric?',
    postedOn: '2026-12-07',
  },
  {
    id: 'fixture-comment-educator',
    postId: 'fixture-post-video',
    personaSlug: 'educator',
    body: 'I’m already thinking of a workshop around this.',
    postedOn: '2026-12-07',
  },
  {
    id: 'fixture-comment-mother',
    postId: 'fixture-post-video',
    personaSlug: 'mother',
    body: 'Cool! But remember to eat something, ok?',
    postedOn: '2026-12-07',
  },
  {
    id: 'fixture-comment-text',
    postId: 'fixture-post-text',
    personaSlug: 'mother',
    body: 'Fixture comment on another persona’s text post. Not a real remark.',
    postedOn: '2026-12-05',
  },
];
