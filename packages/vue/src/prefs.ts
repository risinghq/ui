// Controls for the reader's look: the theme, the colour scheme, the size
// context and paused motion, saved by prefs.ts. Each renders the server default, then follows the
// attributes on <html>, where the pre-paint script has already put the saved
// value.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/scheme-toggle.css";
import {
  centreOf,
  CONTEXTS,
  getContext,
  getTheme,
  motionPaused,
  pauseMotion,
  setContext,
  setTheme,
  THEMES,
  toggleScheme,
} from "@risinghq/ui/theme/prefs";
import { h, onBeforeUnmount, onMounted, ref, type Ref } from "vue";

import { stateful } from "./component.ts";
import { Select } from "./select.ts";
import { useWords } from "./words.ts";

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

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
  label: "theme" | "sizeContext",
  cls: string,
  values: readonly T[],
  read: () => T,
  write: (value: T) => void,
  fallback: T,
) {
  return stateful<Record<string, never>>(name, () => {
    const words = useWords();
    const current = usePref(read, fallback);
    return () =>
      h(Select, {
        class: cls,
        "aria-label": words[label],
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
  "theme",
  "prefs-select",
  THEMES,
  getTheme,
  setTheme,
  "rising",
);

export const ContextSelect = prefSelect(
  "ContextSelect",
  "sizeContext",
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
    const words = useWords();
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
          "aria-label": props().label ?? words.pauseMotion,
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

/** Switches between light and dark. The icon is the scheme it switches to. */
export const SchemeToggle = stateful<{ label?: string }>(
  "SchemeToggle",
  (props) => () =>
    h(
      "button",
      {
        "data-slot": "button",
        "data-variant": "ghost",
        "data-size": "sm",
        "data-scheme-toggle": "",
        type: "button",
        "aria-label": props().label ?? useWords().toggleScheme,
        onClick: (event: MouseEvent) =>
          toggleScheme(centreOf(event.currentTarget as Element)),
      },
      [
        h(
          "svg",
          {
            viewBox: "0 0 16 16",
            fill: "none",
            "stroke-width": "1.5",
            "stroke-linecap": "round",
            "stroke-linejoin": "round",
            "aria-hidden": "true",
          },
          [
            h("path", {
              "data-moon": "",
              d: "M13.5 9.6A5.75 5.75 0 1 1 6.4 2.5a4.6 4.6 0 0 0 7.1 7.1z",
            }),
            h("path", {
              "data-sun": "",
              d: "M8 5.25a2.75 2.75 0 1 0 0 5.5a2.75 2.75 0 1 0 0-5.5M8 1.25v1.5M8 13.25v1.5M1.25 8h1.5M13.25 8h1.5M3.2 3.2l1.1 1.1M11.7 11.7l1.1 1.1M3.2 12.8l1.1-1.1M11.7 4.3l1.1-1.1",
            }),
          ],
        ),
      ],
    ),
);
