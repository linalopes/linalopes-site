/**
 * Placeholder avatar grounds, using brand colors only.
 * They frame the shared eye graphic until a real portrait URL is set.
 * They are not a permanent identity system.
 */
const tints: Record<string, string> = {
  'data-scientist': 'var(--brand-pink)',
  educator: 'var(--brand-coral)',
  'wearables-expert': 'var(--brand-turquoise)',
  mother: 'var(--brand-magenta)',
  'artist-in-residence': 'var(--brand-violet)',
  'kinetic-sculptor': 'var(--brand-deep-purple)',
};

export function personaTint(slug: string): string {
  return tints[slug] ?? 'var(--brand-pink)';
}
