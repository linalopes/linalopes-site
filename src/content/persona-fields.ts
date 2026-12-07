/** Visible on the site. Draft files stay in the collection but are not routed. */
export const personaStatuses = ['fixture', 'draft', 'published'] as const;

export type PersonaStatus = (typeof personaStatuses)[number];

export function isListedPersona(status: PersonaStatus): boolean {
  return status === 'fixture' || status === 'published';
}
