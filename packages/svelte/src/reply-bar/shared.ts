// Written by scripts/svelte-from-solid.ts from packages/solid/src/reply-bar.tsx. Change that file and run `bun run svelte`.
import type { Content } from "../content.ts";

export type ReplyBarProps = {
  /** Names the first tool and the field, such as "Write a reply". */
  label: string;
  /** The first tool's icon. Defaults to a speech bubble. */
  icon?: Content;
  /** The other tools: a <button> each, holding an icon, with its own name. */
  children?: Content;
  /** A <button> that stands apart, whose room the open field takes. */
  end?: Content;
  /** Sends the text. The bar is busy until the promise settles. */
  action: (text: string) => Promise<unknown>;
  /** Runs when the action fails. The text is still in the field. */
  onError?: (error: unknown) => void;
  /** Names the send button. Defaults to "Send". */
  sendLabel?: string;
  /** Read out while it sends. Defaults to "Sending". */
  busyLabel?: string;
  /** Read out when it is sent. Defaults to "Sent". */
  doneLabel?: string;
  /** Read out when it fails. Defaults to "Not sent". */
  failedLabel?: string;
  /** Turns the first tool off. */
  disabled?: boolean;
  class?: string;
};
