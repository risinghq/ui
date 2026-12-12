import {
  camelize,
  defineComponent,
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

const keepsCase = (key: string) =>
  key.startsWith("data-") || key.startsWith("aria-");

function merged(attrs: Record<string, unknown>, declared: object) {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(attrs))
    out[keepsCase(key) ? key : camelize(key)] = value;
  return { ...out, ...declared };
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
 * `aria-` names stay. `booleans` are declared, so a bare `required` reads as
 * true. The render places class, style and listeners itself, so Vue must not
 * copy them onto the root a second time.
 */
export function component<P>(
  render: (props: P, ctx: Omit<SetupContext, "expose">) => VNodeChild,
  booleans: readonly string[] = [],
): FunctionalComponent<P> {
  const fc: FunctionalComponent<P> = (props, ctx) =>
    render(merged(ctx.attrs, props as object) as P, ctx);
  fc.props = declare(booleans);
  fc.inheritAttrs = false;
  return fc;
}

/**
 * A component with state, taking props as `component` does. `props()` reads
 * them current; call it in the render or a handler. Attributes are not
 * reactive, so derive from them in the render rather than in a watch.
 */
export function stateful<P>(
  name: string,
  setup: (props: () => P, ctx: SetupContext) => () => VNodeChild,
  booleans: readonly string[] = [],
): DefineComponent<P> {
  return defineComponent({
    name,
    inheritAttrs: false,
    props: declare(booleans),
    setup: (declared, ctx) =>
      setup(() => merged(ctx.attrs, declared) as P, ctx),
  }) as unknown as DefineComponent<P>;
}
