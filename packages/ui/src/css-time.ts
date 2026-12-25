/** Reads a CSS time, such as "300ms" or "0.3s", as milliseconds. */
export function milliseconds(value: string): number {
  const n = Number.parseFloat(value);
  if (Number.isNaN(n)) return 0;
  return value.trim().endsWith("ms") ? n : n * 1000;
}
