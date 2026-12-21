import { Button } from "@risinghq/ui/solid/button";
import { TextField } from "@risinghq/ui/solid/field";
import { Show, createSignal } from "solid-js";

/** The Sunday Notes form. This site has no server, and the form says so. */
export function Signup(props: { label?: string; action?: string }) {
  const [sent, setSent] = createSignal(false);
  return (
    <form
      class="signup"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(true);
      }}
    >
      <TextField
        label={props.label ?? "Your email address"}
        name="email"
        type="email"
        autocomplete="email"
        placeholder="you@example.com"
        required
      />
      <Button type="submit" variant="primary" size="lg">
        {props.action ?? "Send me Sunday Notes"}
      </Button>
      <p role="status">
        <Show when={sent()}>This is a demo, so nothing was sent.</Show>
      </p>
    </form>
  );
}
