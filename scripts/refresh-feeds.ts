#!/usr/bin/env node
/**
 * Fetch the published posts and comments CSVs together.
 * Both snapshots are replaced only when both feeds validate.
 * A network or validation failure leaves the previous files in place.
 */
import { commentsCsvUrl, feedRefreshTimeoutMs, postsCsvUrl } from '../src/config/feeds.ts';
import { parsePublishedFeeds } from '../src/lib/feeds/published.ts';
import { createSnapshot, readSnapshot, writeSnapshotPair } from '../src/lib/feeds/snapshot.ts';

async function fetchText(url: string): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), feedRefreshTimeoutMs);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'text/csv,text/plain,*/*' },
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.text();
  } finally {
    clearTimeout(timer);
  }
}

function sameItems(name: 'posts' | 'comments', items: unknown[]): boolean {
  try {
    const previous = readSnapshot(name) as { items?: unknown };
    return JSON.stringify(previous.items) === JSON.stringify(items);
  } catch {
    return false;
  }
}

async function main(): Promise<void> {
  let postsCsv: string;
  let commentsCsv: string;
  try {
    [postsCsv, commentsCsv] = await Promise.all([fetchText(postsCsvUrl), fetchText(commentsCsvUrl)]);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn(`[WARN] fetch failed: ${message}. Previous snapshots kept.`);
    return;
  }

  try {
    const feeds = parsePublishedFeeds(postsCsv, commentsCsv);
    if (sameItems('posts', feeds.posts) && sameItems('comments', feeds.comments)) {
      console.log('[OK] feeds unchanged');
      return;
    }
    const fetchedAt = new Date().toISOString();
    writeSnapshotPair(
      createSnapshot('posts', postsCsvUrl, feeds.posts, fetchedAt),
      createSnapshot('comments', commentsCsvUrl, feeds.comments, fetchedAt),
    );
    console.log(`[OK] posts: ${feeds.posts.length}; comments: ${feeds.comments.length}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`[FAIL] ${message}. Previous snapshots kept.`);
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
