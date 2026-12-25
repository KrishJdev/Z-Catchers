export type Appearance = { winter_enabled: boolean; revision: number };

export function isRevision(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 2147483647;
}

// Only the two public fields can cross the API boundary.
export function parseAppearance(value: unknown): Appearance | null {
  if (!value || typeof value !== 'object' || !('winter_enabled' in value) || !('revision' in value)) return null;
  const { winter_enabled, revision } = value;
  return typeof winter_enabled === 'boolean' && isRevision(revision) ? { winter_enabled, revision } : null;
}

export function latestAppearance(current: Appearance | null, next: Appearance | null) {
  return next && (!current || next.revision > current.revision) ? next : current;
}
