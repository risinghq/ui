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

/** Whether the empty value is one of the options, and so not "none picked". */
export const hasEmptyOption = (entries: readonly OptionEntry[]): boolean =>
  entries.some((entry) =>
    isGroup(entry)
      ? hasEmptyOption(entry.items)
      : !isSeparator(entry) && toOption(entry).value === "",
  );
