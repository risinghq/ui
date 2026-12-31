/** The first letters of the first two words of a name. */
export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]!.toUpperCase())
    .join("");
}

/** How many tints avatar.css paints. */
const TINTS = 8;

/** The tint of a name: the same name has the same one everywhere. */
export function tintOf(name: string) {
  let hash = 0;
  for (const letter of name.trim()) {
    hash = (hash * 31 + letter.codePointAt(0)!) >>> 0;
  }

  return hash % TINTS;
}
