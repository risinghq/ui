// Controls that pick from a few visible options, on @ui-sdk: a segmented
// control and a radio group that keep one value, and toggles that stay pressed.

import "@risinghq/ui/theme/components.css";

export type { Choice } from "./choice/choice.ts";
export { default as RadioGroup } from "./choice/RadioGroup.svelte";
export { default as SegmentedControl } from "./choice/SegmentedControl.svelte";
export {
  default as ToggleGroup,
  type ToggleGroupProps,
  type ToggleItem,
} from "./choice/ToggleGroup.svelte";
/** A button that stays pressed. An icon-only toggle needs an aria-label. */
export { Toggle } from "@ui-sdk/svelte/toggle";
