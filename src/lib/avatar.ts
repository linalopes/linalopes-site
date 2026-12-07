/** Shared mark for personas without a portrait. Not a per-persona color. */
export function avatarMark(slug: string, displayName: string): string {
  const digits = slug.match(/(\d{2})$/);
  if (digits?.[1]) return digits[1];
  const trimmed = displayName.trim();
  return trimmed ? trimmed.slice(0, 1).toUpperCase() : '?';
}
