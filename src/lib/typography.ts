/**
 * Typography helpers for invitation names.
 *
 * Names are the most visible text on an invitation, so we classify their
 * length once and let CSS pick a fitting display size. Counting code points
 * (not UTF-16 units) keeps Uzbek apostrophes and Cyrillic safe.
 */
export type NameSize = 'short' | 'medium' | 'long' | 'xlong';

function codePointLength(value: string): number {
  return Array.from(value.trim()).length;
}

export function nameSize(firstName = '', secondName = ''): NameSize {
  const first = codePointLength(firstName);
  const second = codePointLength(secondName);
  const longest = Math.max(first, second);
  const total = first + second;

  if (longest > 24 || total > 38) return 'xlong';
  if (longest > 16 || total > 28) return 'long';
  if (longest > 11 || total > 20) return 'medium';
  return 'short';
}
