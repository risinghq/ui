import { ConfirmSplitButton } from "@risinghq/ui/solid/confirm-split-button";
import { createSignal } from "solid-js";

export default function Split() {
  const [deleted, setDeleted] = createSignal(0);

  return (
    <div
      style={{
        display: "grid",
        gap: "0.75rem",
        "justify-items": "center",
      }}
    >
      <ConfirmSplitButton
        label="Delete the draft"
        doneLabel="Deleted"
        action={() => setDeleted((count) => count + 1)}
      />
      <small>Drafts deleted: {deleted()}</small>
    </div>
  );
}
