import { Button } from "@risinghq/ui/solid/button";
import { Burst, shake } from "@risinghq/ui/solid/feedback";
import { TextField } from "@risinghq/ui/solid/field";
import { createSignal } from "solid-js";

export default function Basic() {
  const [code, setCode] = createSignal("");
  const [redeemed, setRedeemed] = createSignal(false);
  const [error, setError] = createSignal<string>();
  const [field, setField] = createSignal<HTMLDivElement>();

  const redeem = (event: SubmitEvent) => {
    event.preventDefault();
    if (code().trim().toUpperCase() === "WELCOME") {
      setError(undefined);
      setRedeemed(true);
      return;
    }
    setError("That code is not valid. Try WELCOME.");
    shake(field()!);
  };

  return (
    <form
      onSubmit={redeem}
      style={{ display: "grid", gap: "var(--space-3)", "max-width": "20rem" }}
    >
      <div ref={setField}>
        <TextField
          label="Gift code"
          name="code"
          value={code()}
          error={error()}
          onValueChange={(value) => setCode(value)}
        />
      </div>
      <Burst when={redeemed()} count={10}>
        <Button type="submit" variant="primary" disabled={redeemed()}>
          {redeemed() ? "Redeemed" : "Redeem"}
        </Button>
      </Burst>
    </form>
  );
}
