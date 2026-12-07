import { personaTint } from '../data/persona-tints';
import type { ResolvedPost } from '../lib/demo-feed';
import { formatFeedDate } from '../lib/dates';
import { appendRichText } from '../lib/feeds/rich-text';
import { href } from '../lib/paths';

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  return node;
}

function avatar(slug: string, avatarUrl: string, size: 'sm' | 'md'): HTMLSpanElement {
  const wrap = el('span', `avatar avatar--${size}`);
  wrap.style.setProperty('--avatar-tint', personaTint(slug));
  const image = el('img');
  image.src = avatarUrl || href('collage/eye.svg');
  image.alt = '';
  image.width = 96;
  image.height = 96;
  wrap.append(image);
  return wrap;
}

function unavailable(alt: string): HTMLParagraphElement {
  const note = el('p', 'post__body');
  note.textContent = alt ? `Media unavailable. ${alt}` : 'Media unavailable.';
  return note;
}

function media(post: ResolvedPost): HTMLElement | null {
  if (post.kind === 'text' || !post.mediaUrl) return null;
  const figure = el('figure', post.kind === 'video' ? 'post__media post__media--video' : 'post__media');
  if (post.kind === 'image') {
    const image = el('img');
    image.src = post.mediaUrl;
    image.alt = post.mediaAlt;
    image.width = 1200;
    image.height = 420;
    image.addEventListener('error', () => {
      figure.replaceWith(unavailable(post.mediaAlt));
    });
    figure.append(image);
    return figure;
  }
  const video = el('video');
  video.controls = true;
  video.preload = 'none';
  const source = el('source');
  source.src = post.mediaUrl;
  video.append(source);
  video.addEventListener('error', () => {
    figure.replaceWith(unavailable(post.mediaAlt));
  });
  figure.append(video);
  return figure;
}

function iconButton(label: string, path: string): HTMLButtonElement {
  const button = el('button');
  button.type = 'button';
  button.disabled = true;
  button.setAttribute('aria-disabled', 'true');
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  const shape = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  shape.setAttribute('d', path);
  svg.append(shape);
  const hidden = el('span', 'visually-hidden');
  hidden.textContent = label;
  button.append(svg, hidden);
  return button;
}

/** Build one post card with text nodes. CSV text is never assigned to innerHTML. */
export function renderPost(post: ResolvedPost): HTMLElement {
  const article = el('article', 'post');
  article.id = `post-${post.id}`;
  article.dataset.category = post.category;
  article.dataset.postId = post.id;
  article.setAttribute('aria-labelledby', `post-${post.id}-name`);

  const header = el('header', 'post__head');
  const who = el('a', 'post__who');
  who.href = href(`/lina/${post.persona.slug}/`);
  who.append(avatar(post.persona.slug, post.persona.avatarUrl, 'md'));
  const names = el('span');
  const name = el('span', 'post__name');
  name.id = `post-${post.id}-name`;
  name.textContent = post.persona.displayName;
  const handle = el('span', 'post__handle');
  handle.textContent = post.persona.handle;
  names.append(name, handle);
  who.append(names);
  const time = el('time', 'post__time');
  time.dateTime = post.postedOn;
  time.textContent = formatFeedDate(post.postedOn);
  header.append(who, time);

  const body = el('p', 'post__body');
  appendRichText(body, post.body);
  article.append(header, body);
  const picture = media(post);
  if (picture) article.append(picture);

  const actions = el('div', 'post__actions');
  actions.append(
    iconButton('Like, not available', 'M12 20s-7-4.4-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.6-7 9-7 9z'),
    iconButton('Reply, not available', 'M5 6h14v9H8l-3 3z'),
    iconButton('Share, not available', 'M14 5h5v5M19 5l-8 8M10 7H5v12h12v-5'),
  );
  article.append(actions);

  if (post.tags.length > 0) {
    const tags = el('ul', 'tags');
    for (const tag of post.tags) {
      const item = el('li');
      item.textContent = `#${tag}`;
      tags.append(item);
    }
    article.append(tags);
  }

  if (post.links.length > 0) {
    const links = el('ul', 'post__links');
    for (const link of post.links) {
      const item = el('li');
      const anchor = el('a');
      anchor.href = link.href;
      anchor.rel = 'noreferrer noopener';
      anchor.textContent = link.label;
      item.append(anchor);
      links.append(item);
    }
    article.append(links);
  }

  const comments = el('section', 'comments');
  comments.setAttribute('aria-label', 'Comments');
  if (post.comments.length > 0) {
    const list = el('ol', 'comment-list');
    for (const comment of post.comments) {
      const item = el('li', 'comment');
      const person = el('a', 'comment__who');
      person.href = href(`/lina/${comment.persona.slug}/`);
      person.append(avatar(comment.persona.slug, comment.persona.avatarUrl, 'sm'));
      const commentNames = el('span', 'comment__names');
      const commentName = el('span', 'comment__name');
      commentName.textContent = comment.persona.displayName;
      const commentHandle = el('span', 'comment__handle');
      commentHandle.textContent = comment.persona.handle;
      commentNames.append(commentName, commentHandle);
      person.append(commentNames);
      const commentTime = el('time', 'comment__time');
      commentTime.dateTime = comment.postedOn;
      commentTime.textContent = formatFeedDate(comment.postedOn);
      const commentBody = el('p', 'comment__body');
      appendRichText(commentBody, comment.body);
      item.append(person, commentTime, commentBody);
      list.append(item);
    }
    comments.append(list);
  }

  const action = el('div', 'comment-action');
  const button = el('button');
  button.type = 'button';
  button.dataset.action = 'comment';
  button.dataset.postId = post.id;
  button.textContent = 'Comment';
  const note = el('p', 'comment-action__note');
  note.textContent =
    'Opens a Google Form for the owner. She signs in and chooses the persona. Visitors cannot publish.';
  action.append(button, note);
  comments.append(action);
  article.append(comments);
  return article;
}

export function renderFeed(list: HTMLElement, posts: ResolvedPost[]): void {
  list.replaceChildren(...posts.map((post) => renderPost(post)));
}
