import { Button } from "@risinghq/ui/solid/button";
import { ScrambleText } from "@risinghq/ui/solid/motifs";
import { createSignal } from "solid-js";

const CAPTIONS = [
  "Triage incoming issues",
  "Draft the release notes",
  "Answer questions from support",
  "Review the open pull requests",
];

export default function Basic() {
  const [at, setAt] = createSignal(0);
  return (
    <div
      style={{
        display: "grid",
        gap: "var(--space-3)",
        "justify-items": "start",
      }}
    >
      <p style={{ "font-family": "var(--font-mono)" }} aria-live="polite">
        <ScrambleText text={CAPTIONS[at()]!} />
      </p>
      <Button
        variant="secondary"
        size="sm"
        onClick={() => setAt((at() + 1) % CAPTIONS.length)}
      >
        Next caption
      </Button>
    </div>
  );
}
