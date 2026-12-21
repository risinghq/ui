import { Button } from "@risinghq/ui/solid/button";
import { TextField } from "@risinghq/ui/solid/field";
import { Show, createSignal } from "solid-js";

/** The email step of log-in and sign-up. */
export function EmailStep() {
  const [sent, setSent] = createSignal(false);
  return (
    <form
      class="auth-actions"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(true);
      }}
    >
      <TextField
        aria-label="Email address"
        name="email"
        type="email"
        autocomplete="email"
        placeholder="Enter your email address…"
        data-size="lg"
        required
        autofocus
      />
      <Button type="submit" size="lg">
        Continue with email
      </Button>
      <p role="status">
        <Show when={sent()}>
          This is a demo, so there is no account to open.
        </Show>
      </p>
    </form>
  );
}
