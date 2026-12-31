// A small button that copies text and says how it went.

import { copier, type CopyOutcome } from "@risinghq/ui/copy";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import { useReducer } from "react";

import { replace, useFirst } from "./own.ts";
import { useWords } from "./words.tsx";

/** Copies `text` to the clipboard and says so for a moment. */
export function CopyButton({ text }: { text: string }) {
  const words = useWords();
  const [outcome, say] = useReducer(
    replace<CopyOutcome | undefined>,
    undefined,
  );
  const copy = useFirst(() => copier(say));

  const labels = { copied: words.copied, failed: words.notCopied };
  const says = outcome ? labels[outcome] : words.copy;

  return (
    <button
      type="button"
      data-slot="button"
      data-variant="ghost"
      data-size="sm"
      onClick={() => void copy(text)}
    >
      {says}
    </button>
  );
}
