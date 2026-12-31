// The state a part keeps. `useState` is not used in this package: a value that
// is only replaced takes `replace`, and values that change together take a
// reducer of their own, beside the part.

import { useReducer } from "react";

/** The reducer of a value that is only ever replaced. */
export const replace = <T>(_before: T, next: T): T => next;

/**
 * A value the owner may hold, and the part keeps when they do not.
 *
 * `change` keeps the next value and tells the owner. `keep` only keeps it, as
 * when a form resets, and is the same function on every render.
 */
export function useOwn<T, First = T>(
  held: T | undefined,
  first: First,
  onChange?: (next: T) => void,
) {
  const [own, keep] = useReducer(replace<T | First>, first);

  const change = (next: T) => {
    keep(next);
    onChange?.(next);
  };

  return [held === undefined ? own : held, change, keep] as const;
}

/** What `read` gave on the first render. */
export function useFirst<T>(read: () => T): T {
  return useReducer(replace<T>, undefined, read)[0];
}
