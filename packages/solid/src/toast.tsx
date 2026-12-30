// Short messages in a stack at the edge of the window. `toast()` adds one from
// anywhere.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/toast.css";
import {
  toast,
  toastRegion,
  type RegionOptions,
  type ToastOptions,
} from "@risinghq/ui/toast";
import { onSettled } from "solid-js";

import { useWords } from "./words.tsx";

export { toast, type ToastOptions };

export type ToasterProps = Pick<RegionOptions, "side" | "align">;

/** Shows the toasts `toast()` adds. Place it once per page. */
export function Toaster(props: ToasterProps) {
  const words = useWords();
  onSettled(() => toastRegion({ words, side: props.side, align: props.align }));
  return null;
}
