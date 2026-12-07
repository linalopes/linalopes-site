import assert from 'node:assert/strict';
import test from 'node:test';
import { commentForm, postForm } from '../src/config/forms.ts';
import { commentsCsvUrl, postsCsvUrl } from '../src/config/feeds.ts';
import { isUuidV4 } from '../src/lib/feeds/contract.ts';
import { newCommentFormUrl, newPostFormUrl } from '../src/lib/feeds/forms.ts';
import { parsePublishedFeeds, loadLiveFeeds, refreshFromCsv } from '../src/lib/feeds/published.ts';
import { postsForPersona, resolveArchive } from '../src/lib/feeds/resolve.ts';
import { parseRichText } from '../src/lib/feeds/rich-text.ts';
import { parseFeedTimestamp } from '../src/lib/feeds/time.ts';

const postHeader =
  'Timestamp,post_id,persona,caption,media_type,media_url,media_alt,category,tags,project_url';
const commentHeader = 'Timestamp,comment_id,post_id,persona,comment';

const postA = '11111111-1111-4111-8111-111111111111';
const postB = '22222222-2222-4222-8222-222222222222';
const commentA = '33333333-3333-4333-8333-333333333333';
const commentB = '44444444-4444-4444-8444-444444444444';

const personas = [
  ['data-scientist', 'Lina, the Data Scientist', '@lina.datascientist'],
  ['educator', 'Lina, the Educator / Professor', '@lina.educator'],
  ['wearables-expert', 'Lina, the Wearables Expert', '@lina.wearables'],
  ['mother', 'Lina, the Mother', '@lina.mother'],
  ['artist-in-residence', 'Lina, the Artist in Residence', '@lina.residency'],
  ['kinetic-sculptor', 'Lina, the Kinetic Sculptor', '@lina.kinetic'],
].map(([slug, displayName, handle]) => ({
  slug,
  displayName,
  handle,
  avatarUrl: '',
  tagline: '',
  status: 'published',
}));

function textPost(id, when, persona, caption, category = 'life') {
  return `${when},${id},${persona},"${caption.replaceAll('"', '""')}",text,,,${category},,`;
}

test('header-only feeds are an empty archive', () => {
  const feeds = parsePublishedFeeds(`${postHeader}\n`, `${commentHeader}\n`);
  assert.deepEqual(feeds.posts, []);
  assert.deepEqual(feeds.comments, []);
});

test('valid posts and comments keep commas, quotes, and line breaks', () => {
  const posts = [
    postHeader,
    textPost(postA, '07.12.2026 22:17:05', 'artist-in-residence', 'Hello, "Tin Man"\nsecond line', 'process'),
    `07.12.2026 10:00:00,${postB},data-scientist,Measured,image,https://res.cloudinary.com/demo/image/upload/a.jpg,A trace,experiments,"heart, skin",https://cinvitro.linalopes.info/`,
  ].join('\n');
  const comments = [
    commentHeader,
    `07.12.2026 22:30:00,${commentB},${postA},mother,"Eat, then continue"`,
    `07.12.2026 22:20:00,${commentA},${postA},kinetic-sculptor,Check the axis`,
  ].join('\n');
  const feeds = parsePublishedFeeds(posts, comments);
  assert.equal(feeds.posts[0]?.body, 'Hello, "Tin Man"\nsecond line');
  assert.deepEqual(feeds.posts[1]?.tags, ['heart', 'skin']);
  assert.equal(feeds.posts[1]?.links[0]?.label, 'Related project');
  assert.equal(feeds.posts[1]?.links[0]?.href, 'https://cinvitro.linalopes.info/');
  assert.equal(parseFeedTimestamp('07.12.2026 22:17:05'), '2026-12-07T21:17:05.000Z');
  assert.equal(parseFeedTimestamp('07.07.2026 22:17:05'), '2026-07-07T20:17:05.000Z');

  const resolved = resolveArchive(feeds, personas);
  assert.deepEqual(
    resolved.map((post) => post.id),
    [postA, postB],
  );
  assert.deepEqual(
    resolved[0]?.comments.map((comment) => comment.id),
    [commentA, commentB],
  );
  assert.equal(resolved[0]?.comments[0]?.persona.slug, 'kinetic-sculptor');
  assert.equal(postsForPersona(resolved, 'data-scientist')[0]?.id, postB);
  assert.equal(postsForPersona(resolved, 'mother').length, 0);
});

test('equal timestamps keep a stable id order', () => {
  const posts = [
    postHeader,
    textPost(postB, '2026-12-07T21:17:05Z', 'mother', 'Later id'),
    textPost(postA, '2026-12-07T21:17:05Z', 'educator', 'Earlier id'),
  ].join('\n');
  const comments = [
    commentHeader,
    `2026-12-07T21:20:00Z,${commentB},${postA},kinetic-sculptor,Second`,
    `2026-12-07T21:20:00Z,${commentA},${postA},mother,First`,
  ].join('\n');
  const resolved = resolveArchive(parsePublishedFeeds(posts, comments), personas);
  assert.deepEqual(
    resolved.map((post) => post.id),
    [postA, postB],
  );
  assert.deepEqual(
    resolved[0]?.comments.map((comment) => comment.id),
    [commentA, commentB],
  );
});

test('invalid rows and ids are rejected', () => {
  const good = textPost(postA, '2026-12-07T21:17:05Z', 'mother', 'Hello');
  assert.throws(() => parsePublishedFeeds(`${postHeader}\n${good}\n${good}\n`, `${commentHeader}\n`));
  assert.throws(() =>
    parsePublishedFeeds(
      `${postHeader}\n${textPost('not-a-uuid', '2026-12-07T21:17:05Z', 'mother', 'Hello')}`,
      `${commentHeader}\n`,
    ),
  );
  assert.throws(() =>
    parsePublishedFeeds(`${postHeader}\n${textPost(postA, '2026-12-07T21:17:05Z', 'stranger', 'Hello')}`, `${commentHeader}\n`),
  );
  assert.throws(() =>
    parsePublishedFeeds(
      `${postHeader}\n${textPost(postA, '07/12/2026 22:17:05', 'mother', 'Hello')}`,
      `${commentHeader}\n`,
    ),
  );
  assert.throws(() =>
    parsePublishedFeeds(
      `${postHeader}\n07.12.2026 10:00:00,${postA},mother,Look,image,http://example.com/a.jpg,Alt,life,,`,
      `${commentHeader}\n`,
    ),
  );
  const comments = `${commentHeader}\n07.12.2026 22:20:00,${commentA},${postB},mother,Missing parent`;
  assert.throws(() => parsePublishedFeeds(`${postHeader}\n${good}`, comments));
  const duplicateComment = [
    commentHeader,
    `07.12.2026 22:20:00,${commentA},${postA},mother,One`,
    `07.12.2026 22:21:00,${commentA},${postA},educator,Two`,
  ].join('\n');
  assert.throws(() => parsePublishedFeeds(`${postHeader}\n${good}`, duplicateComment));
  assert.equal(isUuidV4(postA), true);
  assert.equal(isUuidV4('11111111-1111-3111-8111-111111111111'), false);
});

test('form urls prefill the real entry ids', () => {
  const postUrl = new URL(newPostFormUrl(postA));
  assert.equal(postUrl.origin + postUrl.pathname, postForm.viewUrl);
  assert.equal(postUrl.searchParams.get('usp'), 'pp_url');
  assert.equal(postUrl.searchParams.get(`entry.${postForm.postIdEntry}`), postA);

  const commentUrl = new URL(newCommentFormUrl(postA, commentA));
  assert.equal(commentUrl.origin + commentUrl.pathname, commentForm.viewUrl);
  assert.equal(commentUrl.searchParams.get(`entry.${commentForm.commentIdEntry}`), commentA);
  assert.equal(commentUrl.searchParams.get(`entry.${commentForm.postIdEntry}`), postA);
  assert.throws(() => newPostFormUrl('row-12'));
});

test('a failed or invalid refresh keeps the previous archive', async () => {
  const previous = parsePublishedFeeds(
    `${postHeader}\n${textPost(postA, '2026-12-07T21:17:05Z', 'mother', 'Kept')}`,
    `${commentHeader}\n`,
  );
  const invalid = refreshFromCsv(previous, `${postHeader}\n`, 'not,a,feed');
  assert.equal(invalid.replaced, false);
  assert.equal(invalid.feeds.posts[0]?.body, 'Kept');

  const failed = await loadLiveFeeds(
    previous,
    async () => {
      throw new Error('offline');
    },
    async () => `${commentHeader}\n`,
  );
  assert.equal(failed.replaced, false);
  assert.equal(failed.feeds.posts[0]?.id, postA);

  const next = await loadLiveFeeds(
    previous,
    async () => `${postHeader}\n${textPost(postB, '2026-12-07 22:00:00', 'educator', 'Fresh')}`,
    async () => `${commentHeader}\n07.12.2026 22:05:00,${commentA},${postB},mother,Noted`,
  );
  assert.equal(next.replaced, true);
  assert.equal(next.feeds.posts[0]?.id, postB);
  assert.equal(next.feeds.comments[0]?.postId, postB);
});

test('captions cannot inject markup', () => {
  const nodes = parseRichText('See [the work](https://emotion.linalopes.info/) and <script>alert(1)</script>');
  assert.equal(nodes.some((node) => node.type === 'link' && node.href === 'https://emotion.linalopes.info/'), true);
  assert.equal(JSON.stringify(nodes).includes('<script>'), true);
  assert.equal(nodes.some((node) => node.type === 'link' && node.href.startsWith('javascript:')), false);
});

test('configured endpoints are the supplied feeds', () => {
  assert.match(postsCsvUrl, /gid=1486670481/);
  assert.match(commentsCsvUrl, /gid=1990852473/);
  assert.match(postForm.viewUrl, /1FAIpQLSdN9DYjFty_zR11QHkZ-o0a-kWFtoA8EvX3CHbZt0X_wRfDqg/);
  assert.match(commentForm.viewUrl, /1FAIpQLSc9E2sGg7IhMGKJmtx7qNSQSbB_fxFA6_rEIGFQfY225_sn4g/);
});
