// A field that keeps a secret covered, with a button that shows it for a few
// seconds and copies it meanwhile. Painted by the theme's secret-field.css and
// run by @risinghq/ui/secret-field.

import { coverSecret, secretField } from "@risinghq/ui/secret-field";

import "@risinghq/ui/theme/letters.css";
import "@risinghq/ui/theme/secret-field.css";
import { useEffect, useRef } from "react";

import { useWords } from "./words.tsx";

export type SecretFieldProps = {
  /** Names the secret, such as "Card number". */
  label: string;
  /** Spaces part it into the words that change together. */
  value: string;
  /**
   * What is seen while it is covered, with as many words. Defaults to the first
   * and the last word with crosses between them.
   */
  covered?: string;
  /** How long it stays, in ms. Defaults to 4000. */
  hideAfter?: number;
  /** Names the button. Defaults to "Show". */
  showLabel?: string;
  /** Names it while the secret is shown. Defaults to "Copy". */
  copyLabel?: string;
  /** Read out once copied. Defaults to "Copied". */
  copiedLabel?: string;
  /** Read out when the browser refuses to copy. Defaults to "Not copied". */
  failedLabel?: string;
  /** Read out once it is covered again. Defaults to "Hidden". */
  hiddenLabel?: string;
  className?: string;
};

export function SecretField(props: SecretFieldProps) {
  const words = useWords();
  const {
    label,
    value,
    covered = coverSecret(value),
    hideAfter = 4000,
    showLabel = words.show,
    copyLabel = words.copy,
    copiedLabel = words.copied,
    failedLabel = words.notCopied,
    hiddenLabel = words.hidden,
    className,
  } = props;
  const root = useRef<HTMLSpanElement>(null);
  const now = {
    value,
    hideAfter,
    showLabel,
    copyLabel,
    copiedLabel,
    failedLabel,
    hiddenLabel,
  };
  const work = useRef(now);

  useEffect(() => {
    work.current = now;
  });
  useEffect(() => secretField(root.current!, () => work.current), []);

  return (
    <span
      data-slot="secret-field"
      role="group"
      aria-label={label}
      className={className}
      ref={root}
    >
      <span data-slot="secret-field-covered">{covered}</span>
      <span data-slot="secret-field-text" aria-hidden="true" />
      <button
        type="button"
        data-slot="secret-field-button"
        aria-label={showLabel}
      >
        <svg
          data-slot="secret-field-ring"
          viewBox="0 0 88 88"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path
            pathLength={1}
            d="M44 2h20a22 22 0 0 1 22 22v40a22 22 0 0 1-22 22H24A22 22 0 0 1 2 64V24A22 22 0 0 1 24 2Z"
          />
        </svg>
        <svg
          data-slot="secret-field-icon"
          data-of="show"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M12 4.2C6.7 4.2 2.7 7.7.7 11a2 2 0 0 0 0 2c2 3.3 6 6.8 11.3 6.8s9.3-3.5 11.3-6.8a2 2 0 0 0 0-2c-2-3.3-6-6.8-11.3-6.8Zm0 3.1a4.7 4.7 0 1 1 0 9.4 4.7 4.7 0 0 1 0-9.4Zm0 2.5a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4Z"
          />
        </svg>
        <svg
          data-slot="secret-field-icon"
          data-of="copy"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M9.5 1h6v4.5A2.5 2.5 0 0 0 18 8h4v7.5a2 2 0 0 1-2 2h-2.5V12L12 6.5H7.5V3a2 2 0 0 1 2-2Zm7.3.2L21.8 6.5H18a1.2 1.2 0 0 1-1.2-1.2Z" />
          <path d="M4 8h5v4.5A2.5 2.5 0 0 0 11.5 15H16v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2Zm6.5.2 5.2 5.3h-4a1.2 1.2 0 0 1-1.2-1.2Z" />
        </svg>
        <svg
          data-slot="secret-field-icon"
          data-of="copied"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m4 13 5.5 5.5L20 6" />
        </svg>
      </button>
      <span
        data-slot="secret-field-status"
        role="status"
        className="ui-visually-hidden"
      />
    </span>
  );
}
