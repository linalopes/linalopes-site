import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import test from 'node:test';
import { avatarMark } from '../src/lib/avatar.ts';
import { isListedPersona } from '../src/content/persona-fields.ts';
import { commentsCsvUrl, postsCsvUrl } from '../src/config/feeds.ts';
import { demoComments, demoPosts } from '../src/data/fixtures/feed.ts';
import { resolveDemoFeed } from '../src/lib/demo-feed.ts';
import { href } from '../src/lib/paths.ts';

const root = join(import.meta.dirname, '..');

const personaFiles = [
  'artist-in-residence.md',
  'data-scientist.md',
  'educator.md',
  'kinetic-sculptor.md',
  'mother.md',
  'wearables-expert.md',
];

test('CSV slots are empty strings', () => {
  assert.equal(postsCsvUrl, '');
  assert.equal(commentsCsvUrl, '');
});

test('paths keep the GitHub Pages base and do not slash files', () => {
  assert.equal(href('/about/', '/linasverse'), '/linasverse/about/');
  assert.equal(href('/', '/linasverse'), '/linasverse/');
  assert.equal(href('/#linas', '/linasverse'), '/linasverse/#linas');
  assert.equal(href('lina/data-scientist', '/'), '/lina/data-scientist/');
  assert.equal(href('/fixtures/trace.svg', '/linasverse/'), '/linasverse/fixtures/trace.svg');
});

test('the six founding personas are fixtures without invented biographies', () => {
  const dir = join(root, 'src/content/personas');
  const files = readdirSync(dir).filter((name) => name.endsWith('.md')).sort();
  assert.deepEqual(files, personaFiles);

  for (const file of files) {
    const text = readFileSync(join(dir, file), 'utf8');
    const slug = file.replace(/\.md$/, '');
    assert.match(text, new RegExp(`id: ${slug}`));
    assert.match(text, new RegExp(`slug: ${slug}`));
    assert.match(text, /status: fixture/);
    assert.match(text, /displayName: "Lina, the /);
    assert.match(text, /projects: \[\]/);
    assert.match(text, /links: \[\]/);
    assert.match(text, /interests: \[\]/);
    assert.match(text, /relationships: \[\]/);
    assert.match(text, /avatarUrl: ""/);
    assert.match(text, /approved biography for this persona has not been added yet/i);
  }
});

test('fixture comments sit on another persona’s post', () => {
  const posts = new Map(demoPosts.map((post) => [post.id, post]));
  assert.deepEqual(
    [...new Set(demoPosts.map((post) => post.kind))].sort(),
    ['image', 'text', 'video'],
  );
  assert.equal(demoPosts.some((post) => 'likes' in post), false);
  for (const comment of demoComments) {
    const post = posts.get(comment.postId);
    assert.ok(post, comment.id);
    assert.notEqual(comment.personaSlug, post.personaSlug);
  }

  const personas = [
    ['data-scientist', 'Lina, the Data Scientist', '@lina.data'],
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
    status: 'fixture',
  }));

  const feed = resolveDemoFeed(personas);
  const video = feed.find((post) => post.id === 'fixture-post-video');
  assert.equal(video?.comments.length, 4);
  assert.deepEqual(
    video?.comments.map((comment) => comment.persona.slug),
    ['kinetic-sculptor', 'wearables-expert', 'educator', 'mother'],
  );
});

test('draft personas are not listed', () => {
  assert.equal(isListedPersona('fixture'), true);
  assert.equal(isListedPersona('published'), true);
  assert.equal(isListedPersona('draft'), false);
});

test('avatar marks stay generic', () => {
  assert.equal(avatarMark('fixture-01', 'Fixture 01'), '01');
  assert.equal(avatarMark('studio', 'Studio'), 'S');
});

test('source does not invent live feed credentials or endpoints', () => {
  const forbidden = [/docs\.google\.com/, /spreadsheets\/d\//, /formspree/i, /supabase/i, /service_account/i, /AIza/];
  const files = [join(root, 'astro.config.mjs')];

  /** @param {string} directory */
  function walk(directory) {
    for (const entry of readdirSync(directory)) {
      const path = join(directory, entry);
      if (statSync(path).isDirectory()) {
        walk(path);
        continue;
      }
      if (/\.(astro|css|svg|ts|mjs)$/.test(entry)) files.push(path);
    }
  }

  walk(join(root, 'src'));
  walk(join(root, 'public'));

  for (const path of files) {
    const text = readFileSync(path, 'utf8');
    for (const pattern of forbidden) {
      assert.equal(pattern.test(text), false, `${relative(root, path)} matches ${pattern}`);
    }
  }
});
