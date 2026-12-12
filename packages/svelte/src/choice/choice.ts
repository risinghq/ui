import type { Child } from "../types.ts";

/** One option: a string is both its value and its label. */
export type Choice =
  | string
  | { value: string; label: Child; disabled?: boolean };

export const toChoice = (choice: Choice) =>
  typeof choice === "string"
    ? { value: choice, label: choice as Child }
    : choice;

export type OneOf = {
  options: Choice[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  required?: boolean;
};
