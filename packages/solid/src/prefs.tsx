// Controls for the reader's look: the theme, the colour scheme, the size
// context and paused motion, saved by prefs.ts. Render them in a hydrated island. Each starts
// at the default the server rendered and reads <html> once the page settles,
// where the pre-paint script has already put the saved value.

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
  type Context,
  type Theme,
} from "@risinghq/ui/theme/prefs";
import { createSignal, onSettled } from "solid-js";

import { Select } from "./select.tsx";
import { useWords } from "./words.tsx";

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function ThemeSelect() {
  const words = useWords();
  const [theme, set] = createSignal<Theme>("rising");
  onSettled(() => {
    set(getTheme());
  });
  return (
    <Select
      class="ui-prefs-select"
      aria-label={words.theme}
      options={THEMES.map((t) => ({ value: t, label: capital(t) }))}
      value={theme()}
      onValueChange={(value) => {
        const next = THEMES.find((t) => t === value);
        if (!next) return;
        set(next);
        setTheme(next);
      }}
    />
  );
}

export function ContextSelect() {
  const words = useWords();
  const [context, set] = createSignal<Context>("app");
  onSettled(() => {
    set(getContext());
  });
  return (
    <Select
      class="ui-prefs-select ui-prefs-context"
      aria-label={words.sizeContext}
      options={CONTEXTS.map((c) => ({ value: c, label: capital(c) }))}
      value={context()}
      onValueChange={(value) => {
        const next = CONTEXTS.find((c) => c === value);
        if (!next) return;
        set(next);
        setContext(next);
      }}
    />
  );
}

/** Stops and restarts everything on the page that moves by itself. The label
 * stays the same, since aria-pressed says which state it is in. */
export function MotionToggle(props: { label?: string }) {
  const words = useWords();
  const [paused, set] = createSignal(false);
  onSettled(() => {
    set(motionPaused());
  });
  return (
    <button
      data-slot="button"
      data-variant="ghost"
      data-size="sm"
      data-motion-toggle=""
      type="button"
      aria-label={props.label ?? words.pauseMotion}
      aria-pressed={paused() ? "true" : "false"}
      onClick={() => {
        const next = !motionPaused();
        set(next);
        pauseMotion(next);
      }}
    >
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path
          d={paused() ? "M5 3v10l8-5z" : "M4 3h2.75v10H4zM9.25 3H12v10H9.25z"}
        />
      </svg>
    </button>
  );
}

/** Switches between light and dark. The icon is the scheme it switches to. */
export function SchemeToggle(props: { label?: string }) {
  const words = useWords();
  return (
    <button
      data-slot="button"
      data-variant="ghost"
      data-size="sm"
      data-scheme-toggle=""
      type="button"
      aria-label={props.label ?? words.toggleScheme}
      onClick={(event) => toggleScheme(centreOf(event.currentTarget))}
    >
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path
          data-moon=""
          d="M13.5 9.6A5.75 5.75 0 1 1 6.4 2.5a4.6 4.6 0 0 0 7.1 7.1z"
        />
        <path
          data-sun=""
          d="M8 5.25a2.75 2.75 0 1 0 0 5.5a2.75 2.75 0 1 0 0-5.5M8 1.25v1.5M8 13.25v1.5M1.25 8h1.5M13.25 8h1.5M3.2 3.2l1.1 1.1M11.7 11.7l1.1 1.1M3.2 12.8l1.1-1.1M11.7 4.3l1.1-1.1"
        />
      </svg>
    </button>
  );
}
