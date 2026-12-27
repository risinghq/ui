import { h, type Component, type FunctionalComponent } from "vue";

/** The part marked with data-bare, which keeps the kit's styles off it. It
 * hands the slots on as they are, with the state they are called with. */
/* @__NO_SIDE_EFFECTS__ */
export function bare<T>(part: T): T {
  const Bare: FunctionalComponent = (props, { slots }) =>
    h(part as Component, { "data-bare": "", ...props }, slots);
  Bare.inheritAttrs = false;
  return Bare as T;
}
