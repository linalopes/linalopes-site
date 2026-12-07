import { commentsCsvUrl, feedClientTimeoutMs, postsCsvUrl } from '../config/feeds';
import type { PublishedFeeds } from '../lib/feeds/contract';
import { newCommentFormUrl, newPostFormUrl } from '../lib/feeds/forms';
import { loadLiveFeeds } from '../lib/feeds/published';
import { postsForPersona, resolveArchive } from '../lib/feeds/resolve';
import type { ResolvedPersona, ResolvedPost } from '../lib/demo-feed';
import { renderFeed } from './feed-view';

type BootPersona = ResolvedPersona;

function openExternal(url: string): void {
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
}

async function fetchText(url: string): Promise<string> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), feedClientTimeoutMs);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'text/csv,text/plain,*/*' },
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.text();
  } finally {
    window.clearTimeout(timer);
  }
}

function readPersonas(): BootPersona[] {
  const node = document.getElementById('archive-personas');
  if (!node?.textContent) return [];
  const parsed = JSON.parse(node.textContent) as BootPersona[];
  return Array.isArray(parsed) ? parsed : [];
}

function readFeeds(): PublishedFeeds {
  const node = document.getElementById('archive-feeds');
  if (!node?.textContent) return { posts: [], comments: [] };
  const parsed = JSON.parse(node.textContent) as PublishedFeeds;
  if (!parsed || !Array.isArray(parsed.posts) || !Array.isArray(parsed.comments)) {
    return { posts: [], comments: [] };
  }
  return parsed;
}

function markBrokenMedia(list: HTMLElement): void {
  list.querySelectorAll<HTMLImageElement | HTMLVideoElement>('.post__media img, .post__media video').forEach((media) => {
    const fail = () => {
      const figure = media.closest('.post__media');
      if (!figure) return;
      const note = document.createElement('p');
      note.className = 'post__body';
      const alt = media instanceof HTMLImageElement ? media.alt : '';
      note.textContent = alt ? `Media unavailable. ${alt}` : 'Media unavailable.';
      figure.replaceWith(note);
    };
    media.addEventListener('error', fail);
    if (media instanceof HTMLImageElement && media.complete && media.naturalWidth === 0) fail();
  });
}

export function startArchiveFeed(): void {
  const root = document.querySelector<HTMLElement>('[data-feed-source="snapshot"]');
  if (!root) return;
  const list = root.querySelector<HTMLElement>('.feed-list');
  const empty = root.querySelector<HTMLElement>('.feed-empty');
  const status = root.querySelector<HTMLElement>('.feed-status');
  if (!list || !empty) return;

  const personas = readPersonas();
  const personaSlug = root.dataset.personaSlug ?? '';
  let filter = 'all';
  let archiveCount = list.querySelectorAll('[data-category]').length;
  let previous = readFeeds();
  let refreshing = false;

  const applyFilter = () => {
    const cards = [...list.querySelectorAll<HTMLElement>('[data-category]')];
    let shown = 0;
    for (const card of cards) {
      const visible = filter === 'all' || card.dataset.category === filter;
      card.hidden = !visible;
      if (visible) shown += 1;
    }
    empty.hidden = shown > 0;
    if (!empty.hidden) {
      empty.textContent =
        archiveCount === 0 ? (root.dataset.emptyCopy ?? 'Six Linas. No posts yet.') : 'No posts in this set.';
    }
  };

  const show = (next: ResolvedPost[]) => {
    const visiblePosts = personaSlug ? postsForPersona(next, personaSlug) : next;
    archiveCount = visiblePosts.length;
    previous = {
      posts: next.map((post) => ({
        id: post.id,
        personaSlug: post.persona.slug as PublishedFeeds['posts'][number]['personaSlug'],
        kind: post.kind,
        body: post.body,
        mediaUrl: post.mediaUrl,
        mediaAlt: post.mediaAlt,
        postedOn: post.postedOn,
        category: post.category as PublishedFeeds['posts'][number]['category'],
        tags: post.tags,
        links: post.links,
      })),
      comments: next.flatMap((post) =>
        post.comments.map((comment) => ({
          id: comment.id,
          postId: post.id,
          personaSlug: comment.persona.slug as PublishedFeeds['comments'][number]['personaSlug'],
          body: comment.body,
          postedOn: comment.postedOn,
        })),
      ),
    };
    renderFeed(list, visiblePosts);
    applyFilter();
    if (status) status.textContent = '';
  };

  const refresh = async (announce: boolean) => {
    if (refreshing) return;
    refreshing = true;
    try {
      const result = await loadLiveFeeds(previous, () => fetchText(postsCsvUrl), () => fetchText(commentsCsvUrl));
      if (!result.replaced) {
        if (announce && status) {
          status.textContent = 'The published feed could not be read. This page still shows the last valid archive.';
        }
        return;
      }
      show(resolveArchive(result.feeds, personas));
    } catch {
      if (announce && status) {
        status.textContent = 'The published feed could not be read. This page still shows the last valid archive.';
      }
    } finally {
      refreshing = false;
    }
  };

  root.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const control = target.closest<HTMLElement>('[data-action], [data-filter]');
    if (!control || !root.contains(control)) return;

    if (control.dataset.filter) {
      filter = control.dataset.filter;
      for (const button of root.querySelectorAll<HTMLButtonElement>('[data-filter]')) {
        button.setAttribute('aria-pressed', button === control ? 'true' : 'false');
      }
      applyFilter();
      return;
    }

    if (control.dataset.action === 'refresh') {
      void refresh(true);
      return;
    }

    if (control.dataset.action === 'new-post') {
      openExternal(newPostFormUrl(crypto.randomUUID()));
      return;
    }

    if (control.dataset.action === 'comment' && control.dataset.postId) {
      openExternal(newCommentFormUrl(control.dataset.postId, crypto.randomUUID()));
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') void refresh(false);
  });

  applyFilter();
  markBrokenMedia(list);
  void refresh(false);
}
