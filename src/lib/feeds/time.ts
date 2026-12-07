import { FeedValidationError } from './errors.ts';

/**
 * Europe/Zurich local time, written out so the parser does not depend on the
 * machine's time zone and does not call Date.parse on an ambiguous string.
 *
 * EU daylight-saving: last Sunday of March 01:00 UTC through last Sunday of
 * October 01:00 UTC is UTC+2. The rest of the year is UTC+1.
 */

function lastSundayUtc(year: number, monthIndex: number): number {
  const lastDay = new Date(Date.UTC(year, monthIndex + 1, 0));
  return lastDay.getUTCDate() - lastDay.getUTCDay();
}

/** Offset in minutes east of UTC for an absolute instant. */
export function zurichOffsetMinutes(utcMs: number): 60 | 120 {
  const year = new Date(utcMs).getUTCFullYear();
  const start = Date.UTC(year, 2, lastSundayUtc(year, 2), 1, 0, 0);
  const end = Date.UTC(year, 9, lastSundayUtc(year, 9), 1, 0, 0);
  return utcMs >= start && utcMs < end ? 120 : 60;
}

/** Convert a wall-clock time in Europe/Zurich to an ISO UTC instant. */
export function zurichLocalToIso(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  second: number,
): string {
  const wall = Date.UTC(year, month - 1, day, hour, minute, second);
  for (const offset of [60, 120] as const) {
    const utc = wall - offset * 60_000;
    if (zurichOffsetMinutes(utc) === offset) return new Date(utc).toISOString();
  }
  throw new FeedValidationError('Timestamp is not a valid Europe/Zurich local time');
}

function parts(match: RegExpMatchArray): [number, number, number, number, number, number] {
  return [
    Number(match[1]),
    Number(match[2]),
    Number(match[3]),
    Number(match[4]),
    Number(match[5]),
    Number(match[6] ?? 0),
  ];
}

function inRange(year: number, month: number, day: number, hour: number, minute: number, second: number): void {
  if (month < 1 || month > 12 || day < 1 || day > 31 || hour > 23 || minute > 59 || second > 59) {
    throw new FeedValidationError('Timestamp has an out-of-range component');
  }
  const probe = new Date(Date.UTC(year, month - 1, day));
  if (probe.getUTCFullYear() !== year || probe.getUTCMonth() !== month - 1 || probe.getUTCDate() !== day) {
    throw new FeedValidationError('Timestamp is not a real calendar day');
  }
}

/**
 * Accepts an explicit ISO instant, `YYYY-MM-DD HH:mm:ss` in Europe/Zurich,
 * or Swiss `D.M.YYYY HH:mm:ss` in Europe/Zurich.
 * Slash dates are rejected because day and month cannot be told apart.
 */
export function parseFeedTimestamp(value: string): string {
  const raw = value.trim();
  if (!raw) throw new FeedValidationError('Timestamp is empty');
  if (raw.includes('/')) {
    throw new FeedValidationError('Timestamp uses an ambiguous slash date');
  }

  const iso = raw.match(
    /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?(?:\.(\d+))?(Z|[+-]\d{2}:\d{2})$/,
  );
  if (iso) {
    const [year, month, day, hour, minute, second] = parts(iso);
    inRange(year, month, day, hour, minute, second);
    const zone = iso[8] ?? 'Z';
    const wall = Date.UTC(year, month - 1, day, hour, minute, second);
    if (zone === 'Z') return new Date(wall).toISOString();
    const sign = zone.startsWith('-') ? -1 : 1;
    const [zh, zm] = zone.slice(1).split(':').map(Number);
    return new Date(wall - sign * ((zh ?? 0) * 60 + (zm ?? 0)) * 60_000).toISOString();
  }

  const zurichIso = raw.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?$/);
  if (zurichIso) {
    const clock = parts(zurichIso);
    inRange(...clock);
    return zurichLocalToIso(...clock);
  }

  const swiss = raw.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4}) (\d{1,2}):(\d{2})(?::(\d{2}))?$/);
  if (swiss) {
    const day = Number(swiss[1]);
    const month = Number(swiss[2]);
    const year = Number(swiss[3]);
    const hour = Number(swiss[4]);
    const minute = Number(swiss[5]);
    const second = Number(swiss[6] ?? 0);
    inRange(year, month, day, hour, minute, second);
    return zurichLocalToIso(year, month, day, hour, minute, second);
  }

  throw new FeedValidationError(`Timestamp is not in a supported format: ${raw}`);
}
