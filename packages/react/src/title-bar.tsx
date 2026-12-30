// A bar that names what is open, and whose last button parts into actions.
// Painted by the theme's title-bar.css and run by @risinghq/ui/title-bar.

import { titleBar } from "@risinghq/ui/title-bar";

import "@risinghq/ui/theme/title-bar.css";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

import { useWords } from "./words.tsx";

export type TitleBarAction = {
  value: string;
  /** Names the button, which shows only its icon. */
  label: string;
  /** Draws an <svg>. */
  icon: () => ReactNode;
};

export type TitleBarProps = {
  title: string;
  /** A second line under the title. */
  detail?: string;
  /** Draws the picture before the title, such as an <img>. */
  picture?: () => ReactNode;
  /** Up to three. */
  actions: TitleBarAction[];
  /** Runs with the value of the action that was pressed. */
  onSelect: (value: string) => void;
  /** Shows a way back at the start, and runs when it is pressed. */
  onBack?: () => void;
  backLabel?: string;
  /** Names the button that shows and hides the actions. */
  moreLabel?: string;
  className?: string;
};

export function TitleBar(props: TitleBarProps) {
  const words = useWords();
  const {
    title,
    detail,
    picture,
    actions,
    onSelect,
    onBack,
    backLabel = words.back,
    moreLabel = words.actions,
    className,
  } = props;
  const root = useRef<HTMLDivElement>(null);
  const work = useRef({ onSelect });
  const values = actions.map((action) => action.value).join("\n");
  const hasBack = Boolean(onBack);

  useEffect(() => {
    work.current = { onSelect };
  });
  useEffect(
    () => titleBar(root.current!, () => work.current),
    // The bar finds its buttons when it starts.
    // oxlint-disable-next-line react/exhaustive-effect-dependencies
    [values, hasBack],
  );

  return (
    <div data-slot="title-bar" className={className} ref={root}>
      <svg data-slot="title-bar-picture" aria-hidden="true">
        <path data-slot="title-bar-edge" />
        <path data-slot="title-bar-ground" />
      </svg>
      {onBack && (
        <button
          type="button"
          data-slot="title-bar-back"
          aria-label={backLabel}
          onClick={onBack}
        >
          <Line d="m15 5-7 7 7 7" />
        </button>
      )}
      <div data-slot="title-bar-subject">
        {picture && <span data-slot="title-bar-cover">{picture()}</span>}
        <span data-slot="title-bar-text">
          <span data-slot="title-bar-title">{title}</span>
          {detail && <span data-slot="title-bar-detail">{detail}</span>}
        </span>
      </div>
      {actions.map((action, index) => (
        <button
          key={action.value}
          type="button"
          data-slot="title-bar-action"
          data-value={action.value}
          aria-label={action.label}
          style={{ "--place": actions.length - index } as CSSProperties}
        >
          {action.icon()}
        </button>
      ))}
      <button type="button" data-slot="title-bar-more" aria-label={moreLabel}>
        <Line d="M5 12h.01M12 12h.01M19 12h.01" />
        <Line d="m6 6 12 12M18 6 6 18" />
      </button>
    </div>
  );
}

const Line = ({ d }: { d: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="3"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={d} />
  </svg>
);
