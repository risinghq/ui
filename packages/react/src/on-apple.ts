import { isApple } from "@risinghq/ui/shortcut";
import { useSyncExternalStore } from "react";

const neverChanges = () => () => {};

/** Whether shortcuts read as on Apple's systems, which the server cannot know. */
export const useOnApple = () =>
  useSyncExternalStore(neverChanges, isApple, () => false);
