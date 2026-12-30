// What a part written from its Solid source runs on: state read through a
// function, and props that stay current.

import {
  computed,
  defineComponent,
  h as draw,
  inject,
  onMounted,
  onScopeDispose,
  provide,
  shallowRef,
  watch,
  type InjectionKey,
  type SetupContext,
  type VNode,
  type VNodeChild,
  type VNodeRef,
} from "vue";

import {
  declare,
  drawn,
  merged,
  type Modelled,
  type Stateful,
} from "./component.ts";

type Read<T> = () => T;
type Write<T> = (next: T | ((last: T) => T)) => void;
type Teardown = (() => void) | undefined | void;
type Teller = (...args: unknown[]) => void;

const ALL = Symbol("all props");

const MODEL_EVENTS = ["onUpdate:modelValue", "onUpdate:value"];
const MODEL_NAMES = ["modelValue", ...MODEL_EVENTS];
const OPEN_EVENT = "onUpdate:open";

/** What a part calls to report a change, which `v-model` hears too. */
const reporter =
  (own: Record<string, unknown>, attrs: object, name: string, on: string[]) =>
  (next: unknown, ...details: unknown[]) => {
    const heard = attrs as Record<string, Teller | undefined>;
    (own[name] as Teller | undefined)?.(next, ...details);
    for (const event of on) heard[event]?.(next);
  };

/** Lets `v-model` give what the part reads as `value`, and hear what it
 * reports with `onValueChange`. */
function addModel(props: object, own: Record<string, unknown>, attrs: object) {
  Object.defineProperties(props, {
    value: {
      enumerable: true,
      get: () => (own.value === undefined ? own.modelValue : own.value),
    },
    onValueChange: {
      enumerable: true,
      value: reporter(own, attrs, "onValueChange", MODEL_EVENTS),
    },
  });
}

/** Lets `v-model:open` hear what the part reports with `onOpenChange`. */
const addOpenModel = (
  props: object,
  own: Record<string, unknown>,
  attrs: object,
) =>
  Object.defineProperty(props, "onOpenChange", {
    enumerable: true,
    value: reporter(own, attrs, "onOpenChange", [OPEN_EVENT]),
  });

const hasModel = (names: readonly string[]) =>
  names.includes("value") && names.includes("onValueChange");

/** An object whose every read is current: a declared prop, the attribute as it
 * was written, or the slot of the same name. */
function reader(names: readonly string[], own: object, ctx: SetupContext) {
  const props = { [ALL]: () => merged(ctx.attrs, own, ctx.slots) };
  const read = (name: string) => {
    const value = (own as Record<string, unknown>)[name];
    return value === undefined ? drawn(ctx.slots, name) : value;
  };

  for (const name of names)
    Object.defineProperty(props, name, {
      configurable: true,
      enumerable: true,
      get: () => read(name),
    });
  if (hasModel(names))
    addModel(props, own as Record<string, unknown>, ctx.attrs);
  if (names.includes("onOpenChange"))
    addOpenModel(props, own as Record<string, unknown>, ctx.attrs);
  for (const name of ["class", "style", "aria-label"])
    Object.defineProperty(props, name, { get: () => ctx.attrs[name] });
  return props;
}

/** A component whose setup reads `props` as an object, at any time. */
/* @__NO_SIDE_EFFECTS__ */
export function part<P>(
  name: string,
  { props, booleans }: { props: string[]; booleans: string[] },
  setup: (props: P, ctx: SetupContext) => () => VNodeChild,
): Stateful<Modelled<P>> {
  const held = hasModel(props) ? [...props, "modelValue"] : props;
  return defineComponent({
    name,
    inheritAttrs: false,
    props: declare(booleans, held),
    setup: (own, ctx) =>
      setup(reader([...props, ...booleans], own, ctx) as P, ctx),
  }) as unknown as Stateful<Modelled<P>>;
}

/** The props that are not named, for an element to take. A part that keeps
 * `onValueChange` or `onOpenChange` to itself keeps what `v-model` adds too. */
export function omit<P extends object, K extends string>(
  props: P,
  ...names: K[]
): Omit<P, K> {
  const all = (props as { [ALL]?: () => object })[ALL]?.() ?? props;
  const own: string[] = names;
  const left = [...own];
  if (own.includes("onValueChange")) left.push(...MODEL_NAMES);
  if (own.includes("onOpenChange")) left.push(OPEN_EVENT);
  const kept = Object.entries(all).filter(
    ([name, value]) => value !== undefined && !left.includes(name),
  );
  return Object.fromEntries(kept) as Omit<P, K>;
}

/** State with its setter. A function makes a value that starts over when what
 * it read changes; it gets the value before. */
export function createSignal<T>(): [Read<T | undefined>, Write<T | undefined>];
export function createSignal<T>(
  initial: T | ((last?: T) => T),
): [Read<T>, Write<T>];
export function createSignal<T>(
  initial?: T | ((last?: T) => T),
): [Read<T | undefined>, Write<T | undefined>] {
  const seed =
    typeof initial === "function" ? (initial as (last?: T) => T) : undefined;
  let last = seed ? undefined : (initial as T | undefined);
  const value = shallowRef(last);
  const set = (next: T | undefined) => (value.value = last = next);

  if (seed) watch(() => seed(last), set, { flush: "sync", immediate: true });

  return [
    () => value.value,
    (next) =>
      void set(
        typeof next === "function"
          ? (next as (last: T | undefined) => T | undefined)(last)
          : next,
      ),
  ];
}

export function createMemo<T>(read: (last?: T) => T): Read<T> {
  const value = computed(read);
  return () => value.value;
}

/** Runs on the page once it is drawn and after each change of `read`. What
 * `run` returns undoes it. */
export function createEffect<T>(read: () => T, run: (value: T) => Teardown) {
  let undo: Teardown;

  function rerun(value: T) {
    undo?.();
    undo = run(value);
  }

  onMounted(() => watch(read, rerun, { immediate: true, flush: "post" }));
  onScopeDispose(() => undo?.());
}

export const onCleanup = onScopeDispose;

/** Runs once the part is on the page. What `run` returns undoes it. */
export const onSettled = (run: () => Teardown) =>
  createEffect(
    () => undefined,
    () => run(),
  );

/** `fallback` is what a part outside any parent reads. */
type Context<T> = { key: InjectionKey<T>; fallback?: T };

export const createContext = <T>(fallback?: T): Context<T> => ({
  key: Symbol("context"),
  fallback,
});

export function useContext<T>(context: Context<T>): T {
  const value = inject(context.key, context.fallback);
  if (value === undefined) throw new Error("A part is outside its parent.");
  return value;
}

export const provideContext = <T>({ key }: Context<T>, value: T) =>
  provide(key, value);

/** Gives a context to what its slot draws. `value` is an object, read through
 * so that a later one is seen. */
export const Provided = part<{ context: Context<object>; value: object }>(
  "Provided",
  { props: ["context", "value"], booleans: [] },
  (props, { slots }) => {
    const current = new Proxy(
      {},
      { get: (_, name) => Reflect.get(props.value, name) },
    );
    provideContext(props.context, current);
    return () => slots.default?.();
  },
);

/** Draws `value` when there is one. */
export const given = <T>(
  value: T,
  shown: (value: NonNullable<T>) => VNodeChild,
  otherwise?: () => VNodeChild,
): VNodeChild => (value ? shown(value) : (otherwise?.() ?? null));

type SetElement = (el: never) => void;
const elementRefs = new WeakMap<SetElement, VNodeRef>();

/** A ref that hands `set` the element, of a component too. It is the same
 * function on each render, or Vue would take the element away and give it
 * back every time. */
export function elementRef(set: SetElement | undefined): VNodeRef | undefined {
  if (!set) return undefined;
  const known = elementRefs.get(set);
  if (known) return known;

  const ref: VNodeRef = (target) =>
    set(
      (target && "$el" in target ? target.$el : (target ?? undefined)) as never,
    );
  elementRefs.set(set, ref);
  return ref;
}

type Draw = (...args: any[]) => unknown;
type Any = Draw | string | number | boolean | object | null | undefined | void;

/** `h` without the props of what it draws: the Solid source is checked against
 * them, and Vue's overloads cannot follow a slot's arguments. */
export const h = draw as (
  type: unknown,
  props?: { [name: string]: Any } | object | null,
  children?: Any,
) => VNode;
