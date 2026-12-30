// Written by scripts/vue-from-solid.ts from packages/solid/src/toast.tsx.
// Change that file and run `bun run vue`.

// Short messages in a stack at the edge of the window. `toast()` adds one from
// anywhere.

import {
  toast,
  toastRegion,
  type RegionOptions,
  type ToastOptions,
} from "@risinghq/ui/toast";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/toast.css";
import { onSettled, part } from "./part.ts";
import { useWords } from "./words.ts";

export { toast, type ToastOptions };

export type ToasterProps = Pick<RegionOptions, "side" | "align">;

/** Shows the toasts `toast()` adds. Place it once per page. */
export const Toaster = part<ToasterProps>(
  "Toaster",
  { props: ["side", "align"], booleans: [] },
  (props) => {
    const words = useWords();
    onSettled(() =>
      toastRegion({ words, side: props.side, align: props.align }),
    );
    return () => null;
  },
);
