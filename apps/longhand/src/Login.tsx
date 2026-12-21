import { Button } from "@risinghq/ui/solid/button";
import { TextField } from "@risinghq/ui/solid/field";
import { Show, createSignal } from "solid-js";

/** The member sign-in form. This site has no accounts, and the form says so. */
export function Login() {
  const [sent, setSent] = createSignal(false);
  return (
    <form
      class="login"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(true);
      }}
    >
      <TextField
        label="Email address"
        name="email"
        type="email"
        autocomplete="email"
        required
      />
      <TextField
        label="Password"
        name="password"
        type="password"
        autocomplete="current-password"
        required
      />
      <Button type="submit" variant="primary" size="lg">
        Log In
      </Button>
      <p role="status">
        <Show when={sent()}>
          This is a demo, so there is no account to open.
        </Show>
      </p>
    </form>
  );
}
