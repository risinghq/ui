// Written by scripts/vue-from-solid.ts from packages/solid/src/copy-button.tsx.
// Change that file and run `bun run vue`.

// A small button that copies text and says how it went.

import { copier, type CopyOutcome } from "@risinghq/ui/copy";

import { createSignal, h, part } from "./part.ts";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";

import { useWords } from "./words.ts";

/** Copies `text` to the clipboard and says so for a moment. */
export const CopyButton = part<{ text: string }>(
  "CopyButton",
  { props: ["text"], booleans: [] },
  (props) => {
    const words = useWords();
    const [outcome, setOutcome] = createSignal<CopyOutcome>();
    const copy = copier((next) => setOutcome(next));

    const says = () => {
      if (outcome() === "copied") return words.copied;
      return outcome() === "failed" ? words.notCopied : words.copy;
    };

    return () =>
      h(
        "button",
        {
          type: "button",
          "data-slot": "button",
          "data-variant": "ghost",
          "data-size": "sm",
          onClick: () => void copy(props.text),
        },
        [says()],
      );
  },
);
