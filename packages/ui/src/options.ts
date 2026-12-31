// The options of a list a reader picks from: strings, items, groups and
// separators.

export type Option = { value: string; label: string; disabled?: boolean };

export type OptionGroup = {
  type: "group";
  label: string;
  items: readonly (Option | string)[];
};

export type OptionSeparator = { type: "separator" };

export type OptionEntry = Option | string | OptionGroup | OptionSeparator;

export const toOption = <O extends Option>(option: O | string): O | Option =>
  typeof option === "string" ? { value: option, label: option } : option;

export const isGroup = <E extends string | object>(
  entry: E,
): entry is Extract<E, { type: "group" }> =>
  typeof entry === "object" && "type" in entry && entry.type === "group";

export const isSeparator = <E extends string | object>(
  entry: E,
): entry is Extract<E, { type: "separator" }> =>
  typeof entry === "object" && "type" in entry && entry.type === "separator";

const hasOption = (entries: readonly OptionEntry[], value: string): boolean =>
  entries.some((entry) =>
    isGroup(entry)
      ? hasOption(entry.items, value)
      : !isSeparator(entry) && toOption(entry).value === value,
  );

/** Whether a select needs a row of its own that says nothing is picked. The
    picker of a phone can list that row though it is hidden, so a select whose
    value is one of its options goes without it. */
export const needsEmptyRow = (
  entries: readonly OptionEntry[],
  placeholder: string | undefined,
  picked: string | null | undefined,
): boolean =>
  !hasOption(entries, "") &&
  (placeholder !== undefined || !hasOption(entries, picked ?? ""));
