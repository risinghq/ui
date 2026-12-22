import { Button } from "@risinghq/ui/solid/button";
import { Show, createSignal } from "solid-js";

/** The sign-up choices. Every provider ends in a demo line. */
export function AuthPanel() {
  const [sent, setSent] = createSignal(false);
  const demo = () => setSent(true);

  return (
    <div class="auth-actions">
      <Button variant="primary" size="lg" onClick={demo}>
        Continue with GitHub
      </Button>
      <Button size="lg" onClick={demo}>
        Continue with Google
      </Button>
      <Button size="lg" onClick={demo}>
        Continue with email
      </Button>
      <p role="status">
        <Show when={sent()}>
          This is a demo, so there is no account to open.
        </Show>
      </p>
    </div>
  );
}
