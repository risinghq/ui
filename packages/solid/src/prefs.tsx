// Controls for the reader's look: the theme, the colour scheme and the size
// context, saved by prefs.ts. Render them in a hydrated island. Each starts
// at the default the server rendered and reads <html> once the page settles,
// where the pre-paint script has already put the saved value.

import {
  centreOf,
  CONTEXTS,
  getContext,
  getScheme,
  getTheme,
  setContext,
  setScheme,
  setTheme,
  THEMES,
  type Context,
  type Theme,
} from "@risinghq/ui/theme/prefs";
import { createSignal, onSettled } from "solid-js";

import { Select } from "./select.tsx";

const capital = (s: string) => s[0].toUpperCase() + s.slice(1);

export function ThemeSelect() {
  const [theme, set] = createSignal<Theme>("rising");
  onSettled(() => {
    set(getTheme());
  });
  return (
    <Select
      class="prefs-select"
      aria-label="Theme"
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
  const [context, set] = createSignal<Context>("app");
  onSettled(() => {
    set(getContext());
  });
  return (
    <Select
      class="prefs-select prefs-context"
      aria-label="Size context"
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

export function SchemeToggle() {
  return (
    <button
      data-slot="button"
      data-variant="ghost"
      data-size="sm"
      type="button"
      aria-label="Toggle colour scheme"
      onClick={(event) =>
        setScheme(
          getScheme() === "dark" ? "light" : "dark",
          centreOf(event.currentTarget),
        )
      }
    >
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <circle
          cx="8"
          cy="8"
          r="6"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
        />
        <path d="M8 2a6 6 0 0 1 0 12z" fill="currentColor" />
      </svg>
    </button>
  );
}
