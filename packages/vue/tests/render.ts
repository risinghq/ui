// Solid's `render`, for a fixture that is translated to Vue.

import { createApp, type VNodeChild } from "vue";

export function render(view: () => VNodeChild, root: Element) {
  createApp({ render: view }).mount(root);
}
