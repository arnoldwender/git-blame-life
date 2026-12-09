export type EasterEggType = 'force-push' | 'self-blame' | 'everything' | null;

/** Checks input for easter egg triggers — returns egg type or null */
export function detectEasterEgg(input: string): EasterEggType {
  const lower = input.toLowerCase().trim();
  if (lower.includes('git push --force') || lower.includes('git push -f')) return 'force-push';
  if (lower === 'my own fault' || lower === 'my fault' || lower === 'myself') return 'self-blame';
  if (lower === 'everything') return 'everything';
  return null;
}
