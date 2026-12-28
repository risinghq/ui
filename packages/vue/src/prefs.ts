// Controls for the reader's look: the theme, the colour scheme, the size
// context and paused motion, saved by prefs.ts. Each renders the server default, then follows the
// attributes on <html>, where the pre-paint script has already put the saved
// value.

import {
  centreOf,
  CONTEXTS,
  getContext,
  getScheme,
  getTheme,
  motionPaused,
  pauseMotion,
  setContext,
  setScheme,
  setTheme,
  THEMES,
} from "@risinghq/ui/theme/prefs";
import { h, onBeforeUnmount, onMounted, ref, type Ref } from "vue";

import { stateful } from "./component.ts";
import { Select } from "./select.ts";

const capital = (s: string) => s[0].toUpperCase() + s.slice(1);

/** A ref holding `read()`, refreshed when a pref attribute on <html> changes. */
function usePref<T>(read: () => T, fallback: T): Ref<T> {
  const value = ref(fallback) as Ref<T>;
  let observer: MutationObserver | undefined;
  onMounted(() => {
    value.value = read();
    observer = new MutationObserver(() => {
      value.value = read();
    });
    observer.observe(document.documentElement, {
      attributeFilter: ["data-theme", "data-context", "data-motion"],
    });
  });
  onBeforeUnmount(() => observer?.disconnect());
  return value;
}

/** A select over one pref's values. */
function prefSelect<T extends string>(
  name: string,
  label: string,
  cls: string,
  values: readonly T[],
  read: () => T,
  write: (value: T) => void,
  fallback: T,
) {
  return stateful<Record<string, never>>(name, () => {
    const current = usePref(read, fallback);
    return () =>
      h(Select, {
        class: cls,
        "aria-label": label,
        options: values.map((v) => ({ value: v, label: capital(v) })),
        value: current.value,
        onValueChange: (value: string | null) => {
          const next = values.find((v) => v === value);
          if (next) write(next);
        },
      });
  });
}

export const ThemeSelect = prefSelect(
  "ThemeSelect",
  "Theme",
  "prefs-select",
  THEMES,
  getTheme,
  setTheme,
  "rising",
);

export const ContextSelect = prefSelect(
  "ContextSelect",
  "Size context",
  "prefs-select prefs-context",
  CONTEXTS,
  getContext,
  setContext,
  "app",
);

/** Stops and restarts everything on the page that moves by itself. The label
 * stays the same, since aria-pressed says which state it is in. */
export const MotionToggle = stateful<{ label?: string }>(
  "MotionToggle",
  (props) => {
    const paused = usePref(motionPaused, false);
    return () =>
      h(
        "button",
        {
          "data-slot": "button",
          "data-variant": "ghost",
          "data-size": "sm",
          "data-motion-toggle": "",
          type: "button",
          "aria-label": props().label ?? "Pause motion",
          "aria-pressed": paused.value ? "true" : "false",
          onClick: () => pauseMotion(!paused.value),
        },
        [
          h(
            "svg",
            {
              viewBox: "0 0 16 16",
              fill: "currentColor",
              "aria-hidden": "true",
            },
            [
              h("path", {
                d: paused.value
                  ? "M5 3v10l8-5z"
                  : "M4 3h2.75v10H4zM9.25 3H12v10H9.25z",
              }),
            ],
          ),
        ],
      );
  },
);

export const SchemeToggle = () =>
  h(
    "button",
    {
      "data-slot": "button",
      "data-variant": "ghost",
      "data-size": "sm",
      type: "button",
      "aria-label": "Toggle colour scheme",
      onClick: (event: MouseEvent) =>
        setScheme(
          getScheme() === "dark" ? "light" : "dark",
          centreOf(event.currentTarget as Element),
        ),
    },
    [
      h("svg", { viewBox: "0 0 16 16", "aria-hidden": "true" }, [
        h("circle", {
          cx: "8",
          cy: "8",
          r: "6",
          fill: "none",
          stroke: "currentColor",
          "stroke-width": "1.5",
        }),
        h("path", { d: "M8 2a6 6 0 0 1 0 12z", fill: "currentColor" }),
      ]),
    ],
  );
