import { Button } from "@risinghq/ui/solid/button";
import { TextField } from "@risinghq/ui/solid/field";
import { Show, createSignal } from "solid-js";

/** The newsletter form. This site has no server, and the form says so. */
export function Letter() {
  const [sent, setSent] = createSignal(false);
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setSent(true);
      }}
    >
      <TextField
        label="Notes on card data, once a month"
        name="email"
        type="email"
        autocomplete="email"
        placeholder="Email address"
        required
      />
      <Button type="submit">Sign up</Button>
      <p role="status">
        <Show when={sent()}>This is a demo, so nothing was sent.</Show>
      </p>
    </form>
  );
}
