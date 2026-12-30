// What a scene in a browser test can use, as `window.kit`.

import { createApp, h, type VNodeChild } from "vue";

export { h, nextTick, ref } from "vue";
export * from "../src/button.ts";
export { Composer } from "../src/chat.ts";
export * from "../src/checkbox.ts";
export * from "../src/choice.ts";
export { DateField, DateRangeField } from "../src/date-field.ts";
export * from "../src/disclosure.ts";
export * from "../src/field.ts";
export { Dialog, DialogClose } from "../src/dialog.ts";
export * from "../src/password-field.ts";
export { MotionToggle, SchemeToggle } from "../src/prefs.ts";
export { prefsPrePaint } from "../../theme/src/prefs.ts";
export * from "../src/search.ts";

/** Mounts what `view` renders and returns the app. */
export function show(view: () => VNodeChild) {
  const app = createApp({ render: () => h("main", null, [view()]) });
  app.mount("#app");
  return app;
}
