// A one-time code typed into one input that lies over its drawn slots.

/** What a code is made of. A regular expression tests one character. */
export type CodePattern = "digits" | "letters" | "alphanumeric" | RegExp;

const CHARACTERS = {
  digits: /[0-9]/,
  letters: /[a-z]/i,
  alphanumeric: /[a-z0-9]/i,
};

/** The characters of `text` that fit, as many as the code has. A pasted
 * "123 456" is a code too. */
export function cleanCode(
  text: string,
  pattern: CodePattern,
  length: number,
): string {
  const fits = typeof pattern === "string" ? CHARACTERS[pattern] : pattern;
  return [...text]
    .filter((character) => character.search(fits) === 0)
    .slice(0, length)
    .join("");
}

/** The indexes of the slots, in runs of `size`. */
export const slotRuns = (length: number, size: number): number[][] =>
  Array.from({ length: Math.ceil(length / size) }, (_, run) =>
    Array.from(
      { length: Math.min(size, length - run * size) },
      (_slot, index) => run * size + index,
    ),
  );

/** The slot the next character goes to. */
export const nextSlot = (code: string, length: number) =>
  Math.min(code.length, length - 1);

/** Keeps the unseen caret after the last character, where the slots show it. */
export function keepCaretAtEnd(input: HTMLInputElement): () => void {
  function move() {
    const { selectionStart, selectionEnd, value } = input;
    const isCaret = selectionStart === selectionEnd;
    if (document.activeElement !== input || !isCaret) return;
    if (selectionStart !== value.length)
      input.setSelectionRange(value.length, value.length);
  }

  document.addEventListener("selectionchange", move);
  return () => document.removeEventListener("selectionchange", move);
}
