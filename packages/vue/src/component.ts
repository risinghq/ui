import {
  camelize,
  Comment,
  defineComponent,
  h,
  type DefineComponent,
  type FunctionalComponent,
  type HTMLAttributes,
  type SetupContext,
  type VNodeChild,
} from "vue";

/** What a component renders as a prop or a slot: text, nodes or nothing. */
export type Child = VNodeChild;

/** The props an @ui-sdk part takes, events and fallthrough included. */
export type PropsOf<T> = T extends new (...args: never[]) => { $props: infer P }
  ? P
  : never;

/** Root attributes every component passes through. */
export type Attrs = HTMLAttributes & { [data: `data-${string}`]: unknown };

/** `P` for a caller, who may fill a prop that holds markup with its slot, so
 * no such prop is required. */
type Slottable<P> = {
  [K in keyof P as Child extends P[K] ? never : K]: P[K];
} & {
  [K in keyof P as Child extends P[K] ? K : never]?: P[K];
};

type Slots = SetupContext["slots"];

const keepsCase = (key: string) =>
  key.startsWith("data-") || key.startsWith("aria-");

/** What a slot draws. A slot whose `v-if` is false draws only comments, and
 * counts as absent. */
function drawn(slots: Slots, name: string): Child {
  const nodes = slots[name]?.();
  return nodes?.some((node) => node.type !== Comment) ? nodes : undefined;
}

function merged(attrs: object, declared: object, slots: Slots) {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(attrs))
    out[keepsCase(key) ? key : camelize(key)] = value;
  Object.assign(out, declared);

  // Getters, since a slot may be called only while its component renders.
  for (const name of Object.keys(slots)) {
    const key = camelize(name);
    if (name === "default" || out[key] !== undefined) continue;
    Object.defineProperty(out, key, {
      enumerable: true,
      get: () => drawn(slots, name),
    });
  }

  return out;
}

// The declared props are only the booleans; P types the rest, which arrive
// as attributes, so the options object cannot be typed against P.
const declare = (booleans: readonly string[]) =>
  Object.fromEntries(
    booleans.map((key) => [key, { type: Boolean, default: undefined }]),
  ) as never;

/**
 * A functional component that takes every attribute as a prop, the way the
 * other frameworks do. Vue leaves undeclared attributes as written, so a
 * template's `item-key` is camelized here to reach `itemKey`; `data-` and
 * `aria-` names stay. A named slot fills the prop of its name, so `#title`
 * does what `title` does. `booleans` are declared, so a bare `required` reads
 * as true. The render places class, style and listeners itself, so Vue must
 * not copy them onto the root a second time.
 */
// The annotation lets a bundler drop a component no page imports. It only
// counts as a comment of its own, not inside the one above.
/* @__NO_SIDE_EFFECTS__ */
export function component<P>(
  render: (props: P, ctx: Omit<SetupContext, "expose">) => VNodeChild,
  booleans: readonly string[] = [],
): FunctionalComponent<Slottable<P>> {
  const fc: FunctionalComponent<Slottable<P>> = (props, ctx) =>
    render(merged(ctx.attrs, props as object, ctx.slots) as P, ctx);
  fc.props = declare(booleans);
  fc.inheritAttrs = false;
  return fc;
}

/**
 * A component with state, taking props as `component` does. `props()` reads
 * them current; call it in the render or a handler. Attributes are not
 * reactive, so derive from them in the render rather than in a watch.
 */
/* @__NO_SIDE_EFFECTS__ */
export function stateful<P>(
  name: string,
  setup: (props: () => P, ctx: SetupContext) => () => VNodeChild,
  booleans: readonly string[] = [],
): DefineComponent<Slottable<P>> {
  return defineComponent({
    name,
    inheritAttrs: false,
    props: declare(booleans),
    setup: (declared, ctx) =>
      setup(() => merged(ctx.attrs, declared, ctx.slots) as P, ctx),
  }) as unknown as DefineComponent<Slottable<P>>;
}

/** An element that renders its tag with a data-slot and its default slot. */
/* @__NO_SIDE_EFFECTS__ */
export const slotted = (tag: string, slot: string) =>
  component<Attrs>((props, { slots }) =>
    h(tag, { ...props, "data-slot": slot }, slots.default?.()),
  );
