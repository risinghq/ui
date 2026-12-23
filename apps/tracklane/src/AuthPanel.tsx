import { LinkButton } from "@risinghq/ui/solid/button";
import { Show } from "solid-js";

import { href } from "./data/plans.ts";

/** The log-in or sign-up choices. Each provider opens the demo workspace. */
export function AuthPanel(props: { mode: "login" | "signup" }) {
  const login = () => props.mode === "login";

  return (
    <div class="auth-actions">
      <LinkButton class="google" variant="primary" size="lg" href={href.app}>
        Continue with Google
      </LinkButton>
      <LinkButton size="lg" href={login() ? href.loginEmail : href.signupEmail}>
        Continue with email
      </LinkButton>
      <LinkButton size="lg" href={href.app}>
        Continue with SAML SSO
      </LinkButton>
      <Show when={login()}>
        <LinkButton size="lg" href={href.app}>
          Log in with passkey
        </LinkButton>
      </Show>
    </div>
  );
}
