// Written by scripts/svelte-from-solid.ts from packages/solid/src/secret-field.tsx. Change that file and run `bun run svelte`.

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
  class?: string;
};
