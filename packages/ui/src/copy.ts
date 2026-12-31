// Copies text to the clipboard and says how it went, for a moment.

export type CopyOutcome = "copied" | "failed";

/** How long the outcome shows, in milliseconds. */
const SHOWN = 1500;

/**
 * Makes a function that copies text. `say` gets the outcome, and nothing once
 * it has shown for its time after the newest copy.
 */
export function copier(say: (outcome?: CopyOutcome) => void) {
  let timer: ReturnType<typeof setTimeout> | undefined;

  return async (text: string) => {
    const outcome = await write(text);
    clearTimeout(timer);
    say(outcome);
    timer = setTimeout(() => say(), SHOWN);
  };
}

/** The browser may refuse, and a page without HTTPS has no clipboard. */
async function write(text: string): Promise<CopyOutcome> {
  try {
    await navigator.clipboard.writeText(text);
    return "copied";
  } catch {
    return "failed";
  }
}
