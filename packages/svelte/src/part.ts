// What a part written from its Solid source runs on: Solid's names for state,
// effects and context, made of Svelte's runes.

import { flushSync, getContext, onDestroy, setContext, untrack } from "svelte";
import type { Attachment } from "svelte/attachments";

import type { Without } from "./content.ts";
import { derived, effect, state } from "./runes.svelte.js";

export { fill } from "./fill.ts";
export { untrack };

/** Puts the changes made so far on the page now. */
export const flush = () => flushSync();

export type Accessor<T> = () => T;
type Setter<T> = (next: T | ((last: T) => T)) => void;
type Teardown = (() => void) | undefined | void;

const isSeed = <T>(initial: unknown): initial is (last?: T) => T =>
  typeof initial === "function";

/** State with its setter. A function makes a value that starts over when what
 * it read changes; it gets the value before. */
export function createSignal<T>(): [
  Accessor<T | undefined>,
  Setter<T | undefined>,
];
export function createSignal<T>(
  initial: T | ((last?: T) => T),
): [Accessor<T>, Setter<T>];
export function createSignal<T>(
  initial?: T | ((last?: T) => T),
): [Accessor<any>, Setter<any>] {
  return isSeed<T>(initial) ? derivedSignal(initial) : plainSignal(initial);
}

const nextOf = <T>(next: unknown, last: T): T =>
  typeof next === "function" ? next(last) : (next as T);

function plainSignal<T>(initial: T): [Accessor<T>, Setter<T>] {
  const value = state(initial);
  const set = (next: unknown) => value.set(nextOf(next, untrack(value.get)));
  return [value.get, set];
}

function derivedSignal<T>(seed: (last?: T) => T): [Accessor<T>, Setter<T>] {
  let last: T | undefined;
  const value = derived(() => (last = seed(last)));
  const set = (next: unknown) =>
    value.set((last = nextOf(next, untrack(value.get))));
  return [value.get, set];
}

export function createMemo<T>(read: (last?: T) => T): Accessor<T> {
  let last: T | undefined;
  return derived(() => (last = read(last))).get;
}

/** Runs on the page once it is drawn and after each change of `read`. What
 * `run` returns undoes it. */
export function createEffect<T>(
  read: () => T,
  run: (value: T, last?: T) => Teardown,
) {
  const value = derived(read);
  let last: T | undefined;

  effect(() => {
    const next = value.get();
    const undo = untrack(() => run(next, last));
    last = next;
    return typeof undo === "function" ? () => untrack(undo) : undefined;
  });
}

/** Runs once the part is on the page. What `run` returns undoes it. */
export const onSettled = (run: () => Teardown) =>
  createEffect(() => undefined, run);

export const onCleanup = onDestroy;

export type Context<T> = { key: symbol; fallback?: T };

/* @__NO_SIDE_EFFECTS__ */
export const createContext = <T>(fallback?: T): Context<T> => ({
  key: Symbol("context"),
  fallback,
});

export function useContext<T>(context: Context<T>): T {
  const value = getContext<T | undefined>(context.key) ?? context.fallback;
  if (value === undefined) throw new Error("A part is outside its parent.");
  return value;
}

export const provideContext = <T>(context: Context<T>, value: T) =>
  void setContext(context.key, value);

/** The props that are not named, each still read when it is used. */
export function omit<P extends object, K extends PropertyKey>(
  props: P,
  ...names: K[]
): Without<P, K> {
  const left = new Set<PropertyKey>(names);
  return new Proxy(props, {
    get: (own, name) => (left.has(name) ? undefined : Reflect.get(own, name)),
    has: (own, name) => !left.has(name) && Reflect.has(own, name),
    ownKeys: (own) => Reflect.ownKeys(own).filter((name) => !left.has(name)),
    getOwnPropertyDescriptor(own, name) {
      const given = left.has(name)
        ? undefined
        : Reflect.getOwnPropertyDescriptor(own, name);
      return given && { ...given, configurable: true };
    },
  });
}

type Bound = {
  get: () => unknown;
  set: (next: any) => void;
  /** The owner's `on…Change`. */
  tell: () => ((next: any, ...details: any[]) => void) | undefined;
};

/** `P` with the `onOpenChange` of each `open` always there. */
type Reporting<P> = P & {
  [
    K in keyof P as K extends `on${infer Name}Change`
      ? Uncapitalize<Name> extends keyof P
        ? K
        : never
      : never
  ]-?: NonNullable<P[K]>;
};

/** The props with each `states` name bound to its owner's variable: the part
 * still reads `open` and calls `onOpenChange`. The owner hears of a change
 * first, so it can cancel it or set a value of its own. */
export function withBound<P extends object>(
  given: object,
  states: Record<string, Bound>,
): Reporting<P> {
  const own: Record<PropertyKey, () => unknown> = {};
  for (const [name, bound] of Object.entries(states)) {
    // A value the part wrote itself, with no owner holding one, still counts as
    // not held: a form's reset must find the default, not what was typed.
    let written: unknown;
    const held = () => {
      const value = bound.get();
      return value === written ? undefined : value;
    };
    const change = (next: unknown, ...details: any[]) => {
      const before = untrack(bound.get);
      const isHeld = untrack(held) !== undefined;
      untrack(bound.tell)?.(next, ...details);
      const isRefused = details[0]?.canceled === true;
      if (isRefused || untrack(bound.get) !== before) return;

      bound.set(next);
      // Svelte wraps an array in a proxy, so what it holds is not `next`.
      written = isHeld ? undefined : untrack(bound.get);
    };
    own[name] = held;
    own[`on${name[0]!.toUpperCase()}${name.slice(1)}Change`] = () => change;
  }

  const read = (rest: object, name: PropertyKey) =>
    Object.hasOwn(own, name) ? own[name]!() : Reflect.get(rest, name);
  const has = (rest: object, name: PropertyKey) =>
    Object.hasOwn(own, name)
      ? own[name]!() !== undefined
      : Reflect.has(rest, name);
  const describe = (rest: object, name: PropertyKey): PropertyDescriptor =>
    Object.hasOwn(own, name)
      ? // The setter makes the prop count as bound in a part this one is spread
        // on. The change itself comes back through the owner.
        { get: () => own[name]!(), set: () => {} }
      : { value: read(rest, name) };
  const reporting: object = new Proxy(given, {
    get: read,
    has,
    ownKeys: (rest) => [
      ...Reflect.ownKeys(rest),
      ...Object.keys(own).filter((name) => has(rest, name)),
    ],
    getOwnPropertyDescriptor: (rest, name) =>
      has(rest, name)
        ? { ...describe(rest, name), configurable: true, enumerable: true }
        : undefined,
  });
  return reporting as Reporting<P>;
}

/** The part with `fixed` already given. What its user gives wins. */
export function preset<Part>(part: Part, fixed: object): Part {
  const draw = part as (internals: unknown, props: object) => unknown;
  const drawn = (internals: unknown, props: object) =>
    draw(internals, both(props, fixed));
  return drawn as Part;
}

const both = (props: object, fixed: object) =>
  new Proxy(props, {
    get: (own, name) => Reflect.get(name in own ? own : fixed, name),
    has: (own, name) => name in own || name in fixed,
    ownKeys: (own) => [
      ...new Set([...Reflect.ownKeys(fixed), ...Reflect.ownKeys(own)]),
    ],
    // A bound prop is one with a setter, so its own descriptor goes through.
    getOwnPropertyDescriptor: (own, name) => {
      const found = Reflect.getOwnPropertyDescriptor(
        name in own ? own : fixed,
        name,
      );
      return found && { ...found, configurable: true };
    },
  });

type SetElement = ((el: any) => unknown) | undefined;

/** Hands the element to one function, or to each of several, once it is on the
 * page. */
export const ref =
  (set: SetElement | SetElement[]): Attachment<any> =>
  (el) =>
    untrack(() => {
      for (const give of [set].flat()) give?.(el);
    });

type Styles = Record<string, string | number | null | undefined | false>;

const written = (styles: Styles) =>
  Object.entries(styles)
    .filter(
      ([, value]) => value !== undefined && value !== null && value !== false,
    )
    .map(([name, value]) => `${name}:${value}`);

/** Styles as the text of a `style` attribute. A later one wins. */
export function css(
  ...styles: (Styles | string | null | undefined)[]
): string | undefined {
  const texts: string[] = [];
  let named: Styles = {};

  for (const each of styles) {
    if (typeof each !== "string") {
      Object.assign(named, each);
      continue;
    }
    texts.push(...written(named), each);
    named = {};
  }
  return [...texts, ...written(named)].filter(Boolean).join(";") || undefined;
}

/** An attribute that is there or not, such as `data-open`. */
export const flag = <T>(value: T | boolean): T | "" | undefined =>
  value === true ? "" : value === false ? undefined : value;

/** Follows a row by its item. Text, `true` and a function may be in a list
 * twice, so their place counts too. */
export function rowKey(item: unknown, place: number): unknown {
  if (typeof item === "object" && item) return item;
  return typeof item === "function" ? place : `${place} ${item}`;
}
