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

function textOf(html) {
  return html.replaceAll('&#39;', "'").replaceAll('&apos;', "'");
}

function literal(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replaceAll("'", "(?:'|&#39;)");
}

test('the built feed is a fixture social surface', () => {
  const html = read('index.html');
  assert.match(html, /Lina's Verse/);
  assert.match(html, /One human\. Multiple Linas\./);
  assert.match(html, /The Linas/);
  assert.match(html, /Lina, the Artist in Residence/);
  assert.match(html, /Lina, the Data Scientist/);
  assert.match(html, /@lina\.kinetic/);
  assert.match(html, /data-feed-source="snapshot"/);
  assert.match(html, /Six Linas\. No posts yet\./);
  assert.match(html, /New post/);
  assert.match(html, /Refresh/);
  assert.doesNotMatch(html, /fixture-post-video/);
  assert.doesNotMatch(html, /Demo only/);
  assert.doesNotMatch(html, /Have you checked the friction/);
  assert.match(html, /\/linasverse\/lina\/artist-in-residence\//);
  assert.match(html, /\/linasverse\/collage\/fragment-a\.svg/);
  assert.match(html, /#EA7DFF/i);
  assert.match(html, /Space Grotesk/);
  assert.doesNotMatch(html, /docs\.google\.com/);
  assert.doesNotMatch(html, /mailto:/);
  assert.doesNotMatch(html, />17</);
});

test('persona, about, and contact pages ship', () => {
  const profiles = [
    ['data-scientist', 'If machines are learning, someone has to teach them.', '@lina.datascientist', 'A heartbeat is a signal', 'Analog sensors', 'https://cinvitro.linalopes.info/', 'Creativity in Vitro'],
    ['educator', 'Education is a technology, too.', '@lina.educator', 'changes your life', 'Design thinking', 'https://schoolai.linalopes.info/', "School of Tomorrow's AI"],
    ['wearables-expert', 'Your body is already an interface.', '@lina.wearables', 'wearable electronics since 2010', 'E-textiles', 'https://www.instagram.com/nana.wearables/', 'Nana Wearables'],
    ['mother', 'Giving birth is like shitting a hot brick.', '@lina.mother', 'too much time on iPads', 'Parenting', '', 'Diana e Uma'],
    ['artist-in-residence', "Paris, je t'aime.", '@lina.residency', 'Tin Man', 'Spools', 'https://emotion.linalopes.info/', 'Artificial Emotion'],
    ['kinetic-sculptor', "I don't believe in anything that doesn't spin, blink or beep.", '@lina.kinetic', 'weakness for moving parts', 'Kinetic sculpture', 'https://www.youtube.com/watch?v=X0ZeQHydlrY', 'Selected video'],
  ];

  for (const [slug, tagline, handle, biography, interest, href, title] of profiles) {
    const html = read(`lina/${slug}/index.html`);
    const text = textOf(html);
    for (const phrase of [tagline, handle, biography, interest, title, 'Related Lina']) {
      assert.equal(text.includes(phrase), true, `${slug} is missing ${phrase}`);
    }
    assert.match(html, /No links yet/);
    assert.doesNotMatch(html, /approved biography for this persona has not been added yet/i);
    assert.doesNotMatch(html, /No interests added yet/);
    assert.doesNotMatch(html, /No relationships added yet/);
    assert.doesNotMatch(html, /No project references yet/);
    if (href) {
      assert.match(html, new RegExp(`<a href="${literal(href)}"[^>]*>${literal(title)}</a>`));
    } else {
      assert.match(html, new RegExp(`<li>${literal(title)}</li>`));
      assert.doesNotMatch(html, new RegExp(`<a[^>]*>${literal(title)}</a>`));
    }
  }

  const residency = read('lina/artist-in-residence/index.html');
  assert.match(residency, /Paris, France · 2026–2027/);
  assert.match(residency, /No posts yet/);
  assert.doesNotMatch(residency, /Have you checked the friction/);
  const dataScientist = read('lina/data-scientist/index.html');
  assert.doesNotMatch(dataScientist, /Paris, France/);
  assert.doesNotMatch(dataScientist, /2026–2027/);

  const about = read('about/index.html');
  assert.match(about, /No biography is published here/);
  assert.doesNotMatch(about, /mailto:/);

  const contact = read('contact/index.html');
  assert.match(contact, /No address, email, phone number, or form is published here/);
  assert.doesNotMatch(contact, /mailto:/);
});
