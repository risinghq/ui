// Stroke icons the styled components draw, sized by their slot's CSS and
// coloured by currentColor.

import { h, type VNode } from "vue";

const icon = (draw: () => VNode[]) => () =>
  h(
    "svg",
    {
      viewBox: "0 0 16 16",
      width: "16",
      height: "16",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "1.5",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true",
    },
    draw(),
  );

const path = (d: string) => h("path", { d });

export const Chevron = icon(() => [path("m4 6 4 4 4-4")]);
export const Check = icon(() => [path("m3.5 8.5 3 3 6-7")]);
export const Plus = icon(() => [path("M8 3.5v9M3.5 8h9")]);
export const Minus = icon(() => [path("M3.5 8h9")]);
export const Close = icon(() => [path("m4.5 4.5 7 7m0-7-7 7")]);
export const Magnifier = icon(() => [
  h("circle", { cx: "7", cy: "7", r: "4.5" }),
  path("m10.5 10.5 3 3"),
]);
export const Eye = icon(() => [
  path("M1.5 8s2.5-4.5 6.5-4.5S14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8Z"),
  h("circle", { cx: "8", cy: "8", r: "2" }),
]);
export const EyeOff = icon(() => [
  path(
    "M6.6 3.7A6.6 6.6 0 0 1 8 3.5c4 0 6.5 4.5 6.5 4.5a11 11 0 0 1-1.7 2.2M4.2 4.9A11 11 0 0 0 1.5 8S4 12.5 8 12.5a6.5 6.5 0 0 0 3-.7M2 2l12 12",
  ),
]);
export const Upload = icon(() => [
  path("M8 10.5V2.5m-3 3 3-3 3 3M2.5 10.5v2a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1v-2"),
]);
