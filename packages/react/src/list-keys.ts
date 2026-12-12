type Entry =
  | string
  | { type: "separator" }
  | { type: "group"; label?: string; items: readonly unknown[] }
  | { value: unknown };

const own = (entry: unknown): string => {
  if (typeof entry === "string") return entry;
  if (entry && typeof entry === "object") {
    if ("value" in entry) return String(entry.value);
    if ("type" in entry && entry.type === "group" && "items" in entry) {
      const items = entry.items as readonly unknown[];
      const label = "label" in entry ? entry.label : undefined;
      return `group:${label ?? (items.length ? own(items[0]) : "")}`;
    }
  }
  return "";
};

/**
 * React keys for list data. An item keys by its value and a group by its
 * label or first item; a separator has no identity of its own, so it keys by
 * the entry before it.
 */
export function entryKeys(entries: readonly Entry[]): string[] {
  return entries.map((entry, index) =>
    typeof entry === "object" && "type" in entry && entry.type === "separator"
      ? `separator:${index ? own(entries[index - 1]) : ""}`
      : own(entry),
  );
}
