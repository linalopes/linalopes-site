import { FeedValidationError } from './errors.ts';
import { isUuidV4 } from './contract.ts';

export function requireUuid(value: string, label: string): string {
  const id = value.trim().toLowerCase();
  if (!isUuidV4(id)) throw new FeedValidationError(`${label} is not a UUID v4`);
  return id;
}

export function requireHttps(value: string, label: string): string {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new FeedValidationError(`${label} is not a valid URL`);
  }
  if (url.protocol !== 'https:') throw new FeedValidationError(`${label} must use https`);
  return value.trim();
}
