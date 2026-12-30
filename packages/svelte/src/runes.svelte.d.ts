export type Cell<T> = { get: () => T; set: (next: T) => void };

export function state<T>(initial: T): Cell<T>;

/** A value that starts over when what it read changes, and that can be set
 * until then. */
export function derived<T>(read: () => T): Cell<T>;

export function effect(run: () => void | (() => void)): void;
