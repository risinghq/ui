// An endless sheet to write on by hand, with a pen, a mouse or a finger. Painted
// by the theme's ink.css and run by @risinghq/ui/ink.

import {
  ink,
  INK_ACTIONS,
  INK_LABELS,
  INK_TOOLS,
  INK_ZOOM_IN,
  INK_ZOOM_OUT,
  type InkLabels,
  type InkStroke,
} from "@risinghq/ui/ink";

import "@risinghq/ui/theme/ink.css";
import { useEffect, useRef, type ReactNode } from "react";

export type { InkLabels, InkStroke } from "@risinghq/ui/ink";

export type InkProps = {
  /** What the sheet is for, such as "Working for question 3". */
  label: string;
  /** What the sheet shows first. A new `key` shows another drawing. */
  defaultValue?: InkStroke[];
  /** Receives every stroke after each change, as plain data to save. */
  onValueChange?: (strokes: InkStroke[]) => void;
  /** The names of the buttons, for another language. */
  labels?: Partial<InkLabels>;
  /** Lets the sheet's keys work from anywhere on the page, for its main sheet. */
  pageKeys?: boolean;
  /** The caller's own buttons, after the sheet's. Give each `data-slot="ink-action"`. */
  actions?: ReactNode;
  /** Printed on the paper: ink goes over it, and nothing moves or erases it. */
  children?: ReactNode;
  className?: string;
};

function Icon({ path }: { path: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={path} />
    </svg>
  );
}

export function Ink({
  label,
  defaultValue,
  onValueChange,
  labels,
  pageKeys,
  actions,
  children,
  className,
}: InkProps) {
  const root = useRef<HTMLDivElement>(null);
  const strokes = useRef(defaultValue);
  const change = useRef(onValueChange);
  useEffect(() => {
    change.current = onValueChange;
  });
  useEffect(
    () =>
      ink(root.current!, {
        strokes: strokes.current,
        onChange: (next) => {
          strokes.current = next;
          change.current?.(next);
        },
        pageKeys,
      }),
    [pageKeys],
  );

  const name = (part: keyof InkLabels) => labels?.[part] ?? INK_LABELS[part];
  return (
    <div
      data-slot="ink"
      role="group"
      aria-label={label}
      className={className}
      ref={root}
    >
      <div data-slot="ink-bar">
        {INK_TOOLS.map(([tool, key, path]) => (
          <button
            key={tool}
            type="button"
            data-slot="ink-tool"
            data-tool={tool}
            aria-label={name(tool)}
            aria-keyshortcuts={key}
            title={`${name(tool)} (${key})`}
          >
            <Icon path={path} />
          </button>
        ))}
        {INK_ACTIONS.map(([action, path]) => (
          <button
            key={action}
            type="button"
            data-slot="ink-action"
            data-action={action}
            aria-label={name(action)}
            title={name(action)}
          >
            <Icon path={path} />
          </button>
        ))}
        {actions}
      </div>
      <div data-slot="ink-view">
        {children && <div data-slot="ink-print">{children}</div>}
        <canvas
          data-slot="ink-canvas"
          tabIndex={0}
          role="img"
          aria-label={label}
        />
        <div data-slot="ink-zoom">
          <button
            type="button"
            data-slot="ink-action"
            data-action="zoomOut"
            aria-label={name("zoomOut")}
            title={name("zoomOut")}
          >
            <Icon path={INK_ZOOM_OUT} />
          </button>
          <button
            type="button"
            data-slot="ink-action"
            data-action="showAll"
            title={name("showAll")}
          >
            100%
          </button>
          <button
            type="button"
            data-slot="ink-action"
            data-action="zoomIn"
            aria-label={name("zoomIn")}
            title={name("zoomIn")}
          >
            <Icon path={INK_ZOOM_IN} />
          </button>
        </div>
      </div>
    </div>
  );
}
