/**
 * Published CSV endpoints. This file is the only place those URLs are defined.
 * The Forms live in src/config/forms.ts.
 *
 * Both feeds are public and read-only. There is no API token.
 * Google may cache a published CSV for several minutes.
 */

/** Published posts CSV. */
export const postsCsvUrl =
  'https://docs.google.com/spreadsheets/d/e/2PACX-1vQf4-iMZCZ7TkdHMLLEI0G0uplKCkGKpe7MhGMPNlfxhDnnphNudH55YKezaLMtoo0Q7IlxuSh6bDkk/pub?gid=1486670481&single=true&output=csv';

/** Published comments CSV. */
export const commentsCsvUrl =
  'https://docs.google.com/spreadsheets/d/e/2PACX-1vQf4-iMZCZ7TkdHMLLEI0G0uplKCkGKpe7MhGMPNlfxhDnnphNudH55YKezaLMtoo0Q7IlxuSh6bDkk/pub?gid=1990852473&single=true&output=csv';

/** Browser refresh gives up after this long and keeps the page as it is. */
export const feedClientTimeoutMs = 8000;

/** Snapshot refresh gives up after this long and keeps the committed files. */
export const feedRefreshTimeoutMs = 15000;
