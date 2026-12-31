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
  type Context,
  type Theme,
} from "@risinghq/ui/theme/prefs";
import { useSyncExternalStore } from "react";

import { Select } from "./select.tsx";
import { useWords } from "./words.tsx";

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Re-renders when a pref attribute on <html> changes. */
function onPrefsChange(notify: () => void) {
  const observer = new MutationObserver(notify);
  observer.observe(document.documentElement, {
    attributeFilter: ["data-theme", "data-context", "data-motion"],
  });
  return () => observer.disconnect();
}

export function ThemeSelect() {
  const words = useWords();
  const theme = useSyncExternalStore<Theme>(
    onPrefsChange,
    getTheme,
    () => "rising",
  );
  return (
    <Select
      className="ui-prefs-select"
      aria-label={words.theme}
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
  const words = useWords();
  const context = useSyncExternalStore<Context>(
    onPrefsChange,
    getContext,
    () => "app",
  );
  return (
    <Select
      className="ui-prefs-select ui-prefs-context"
      aria-label={words.sizeContext}
      options={CONTEXTS.map((c) => ({ value: c, label: capital(c) }))}
      value={context}
      onValueChange={(value) => {
        const next = CONTEXTS.find((c) => c === value);
        if (next) setContext(next);
      }}
    />
  );
}

/** Stops and restarts everything on the page that moves by itself. The label
 * stays the same, since aria-pressed says which state it is in. */
export function MotionToggle(props: { label?: string }) {
  const words = useWords();
  const { label = words.pauseMotion } = props;
  const paused = useSyncExternalStore(onPrefsChange, motionPaused, () => false);
  return (
    <button
      data-slot="button"
      data-variant="ghost"
      data-size="sm"
      data-motion-toggle=""
      type="button"
      aria-label={label}
      aria-pressed={paused}
      onClick={() => pauseMotion(!paused)}
    >
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path
          d={paused ? "M5 3v10l8-5z" : "M4 3h2.75v10H4zM9.25 3H12v10H9.25z"}
        />
      </svg>
    </button>
  );
}

/** Switches between light and dark. The icon is the scheme it switches to. */
export function SchemeToggle(props: { label?: string }) {
  const words = useWords();
  const { label = words.toggleScheme } = props;
  return (
    <button
      data-slot="button"
      data-variant="ghost"
      data-size="sm"
      data-scheme-toggle=""
      type="button"
      aria-label={label}
      onClick={(event) => toggleScheme(centreOf(event.currentTarget))}
    >
      <svg
        viewBox="0 0 16 16"
        fill="none"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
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
