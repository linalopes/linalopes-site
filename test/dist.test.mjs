import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const dist = join(import.meta.dirname, '..', 'dist');

function read(path) {
  const file = join(dist, path);
  assert.equal(existsSync(file), true, `missing ${path}`);
  return readFileSync(file, 'utf8');
}

test('the built feed is a fixture social surface', () => {
  const html = read('index.html');
  assert.match(html, /Lina's Verse/);
  assert.match(html, /One human\. Multiple Linas\./);
  assert.match(html, /The Linas/);
  assert.match(html, /Lina, the Artist in Residence/);
  assert.match(html, /Lina, the Data Scientist/);
  assert.match(html, /@lina\.kinetic/);
  assert.match(html, /data-feed-source="fixture"/);
  assert.match(html, /disabled/);
  assert.match(html, /Demo only/);
  assert.match(html, /fixture-post-video/);
  assert.match(html, /Have you checked the friction/);
  assert.match(html, /\/linasverse\/lina\/artist-in-residence\//);
  assert.match(html, /\/linasverse\/collage\/fragment-a\.svg/);
  assert.match(html, /\/linasverse\/fixtures\/trace\.svg/);
  assert.match(html, /\/linasverse\/fixtures\/spools\.svg/);
  assert.match(html, /#EA7DFF/i);
  assert.match(html, /Space Grotesk/);
  assert.doesNotMatch(html, /docs\.google\.com/);
  assert.doesNotMatch(html, /mailto:/);
  assert.doesNotMatch(html, />17</);
});

test('persona, about, and contact pages ship', () => {
  const profiles = [
    ['data-scientist', 'Data Scientist', '@lina.data'],
    ['educator', 'Educator / Professor', '@lina.educator'],
    ['wearables-expert', 'Wearables Expert', '@lina.wearables'],
    ['mother', 'Mother', '@lina.mother'],
    ['artist-in-residence', 'Artist in Residence, Paris, 2026–2027', '@lina.residency'],
    ['kinetic-sculptor', 'Kinetic Sculptor', '@lina.kinetic'],
  ];

  for (const [slug, tagline, handle] of profiles) {
    const html = read(`lina/${slug}/index.html`);
    assert.match(html, new RegExp(tagline.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    assert.match(html, new RegExp(handle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    assert.match(html, /approved biography for this persona has not been added yet/i);
    assert.match(html, /No interests added yet/);
    assert.match(html, /No relationships added yet/);
    assert.match(html, /No project references yet/);
  }

  const profile = read('lina/artist-in-residence/index.html');
  assert.match(profile, /Have you checked the friction/);

  const about = read('about/index.html');
  assert.match(about, /No biography is published here/);
  assert.doesNotMatch(about, /mailto:/);

  const contact = read('contact/index.html');
  assert.match(contact, /No address, email, phone number, or form is published here/);
  assert.doesNotMatch(contact, /mailto:/);
});
