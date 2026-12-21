import { Button, LinkButton } from "@risinghq/ui/solid/button";
import { Show, createSignal } from "solid-js";

import { href } from "./data/plans.ts";

/** The log-in or sign-up choices. Every provider ends in a demo line. */
export function AuthPanel(props: { mode: "login" | "signup" }) {
  const [sent, setSent] = createSignal(false);
  const demo = () => setSent(true);
  const login = () => props.mode === "login";

  return (
    <div class="auth-actions">
      <Button class="google" variant="primary" size="lg" onClick={demo}>
        Continue with Google
      </Button>
      <LinkButton size="lg" href={login() ? href.loginEmail : href.signupEmail}>
        Continue with email
      </LinkButton>
      <Button size="lg" onClick={demo}>
        Continue with SAML SSO
      </Button>
      <Show when={login()}>
        <Button size="lg" onClick={demo}>
          Log in with passkey
        </Button>
      </Show>
      <p role="status">
        <Show when={sent()}>
          This is a demo, so there is no account to open.
        </Show>
      </p>
    </div>
  );
}
