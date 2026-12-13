// Controls for the reader's look: the theme, the colour scheme and the size
// context, saved by prefs.ts. Each renders the server default, then follows the
// attributes on <html>, where the pre-paint script has already put the saved
// value.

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
import { useSyncExternalStore } from "react";

import { Select } from "./select.tsx";

const capital = (s: string) => s[0].toUpperCase() + s.slice(1);

/** Re-renders when a pref attribute on <html> changes. */
function onPrefsChange(notify: () => void) {
  const observer = new MutationObserver(notify);
  observer.observe(document.documentElement, {
    attributeFilter: ["data-theme", "data-context"],
  });
  return () => observer.disconnect();
}

export function ThemeSelect() {
  const theme = useSyncExternalStore<Theme>(
    onPrefsChange,
    getTheme,
    () => "rising",
  );
  return (
    <Select
      className="prefs-select"
      aria-label="Theme"
      options={THEMES.map((t) => ({ value: t, label: capital(t) }))}
      value={theme}
      onValueChange={(value) => {
        const next = THEMES.find((t) => t === value);
        if (next) setTheme(next);
      }}
    />
  );
}

export function ContextSelect() {
  const context = useSyncExternalStore<Context>(
    onPrefsChange,
    getContext,
    () => "app",
  );
  return (
    <Select
      className="prefs-select prefs-context"
      aria-label="Size context"
      options={CONTEXTS.map((c) => ({ value: c, label: capital(c) }))}
      value={context}
      onValueChange={(value) => {
        const next = CONTEXTS.find((c) => c === value);
        if (next) setContext(next);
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
          strokeWidth="1.5"
        />
        <path d="M8 2a6 6 0 0 1 0 12z" fill="currentColor" />
      </svg>
    </button>
  );
}
