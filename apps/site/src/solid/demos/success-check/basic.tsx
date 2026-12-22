import { Button } from "@risinghq/ui/solid/button";
import { SuccessCheck } from "@risinghq/ui/solid/feedback";
import { Show, createSignal } from "solid-js";

export default function Basic() {
  const [saved, setSaved] = createSignal(false);

  const save = async () => {
    setSaved(false);
    await new Promise((done) => setTimeout(done, 800));
    setSaved(true);
  };

  return (
    <div
      style={{
        display: "flex",
        "align-items": "center",
        gap: "var(--space-3)",
      }}
    >
      <Button variant="primary" onClick={save}>
        Save changes
      </Button>
      <Show when={saved()}>
        <span
          role="status"
          style={{
            display: "inline-flex",
            "align-items": "center",
            gap: "var(--space-2)",
          }}
        >
          <SuccessCheck />
          Saved
        </span>
      </Show>
    </div>
  );
}
