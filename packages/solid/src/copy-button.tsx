// A small button that copies text and says how it went.

import { copier, type CopyOutcome } from "@risinghq/ui/copy";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import { createSignal } from "solid-js";

import { useWords } from "./words.tsx";

/** Copies `text` to the clipboard and says so for a moment. */
export function CopyButton(props: { text: string }) {
  const words = useWords();
  const [outcome, setOutcome] = createSignal<CopyOutcome>();
  const copy = copier((next) => setOutcome(next));

  const says = () => {
    if (outcome() === "copied") return words.copied;
    return outcome() === "failed" ? words.notCopied : words.copy;
  };

  return (
    <button
      type="button"
      data-slot="button"
      data-variant="ghost"
      data-size="sm"
      onClick={() => void copy(props.text)}
    >
      {says()}
    </button>
  );
}
