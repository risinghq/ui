import { LinkButton } from "@risinghq/ui/solid/button";

import { href } from "./data/site.ts";

/** The sign-up choices. Every provider opens the same sample account. */
export function AuthPanel() {
  return (
    <div class="auth-actions">
      <LinkButton variant="primary" size="lg" href={href.console}>
        Continue with GitHub
      </LinkButton>
      <LinkButton size="lg" href={href.console}>
        Continue with Google
      </LinkButton>
      <LinkButton size="lg" href={href.console}>
        Continue with email
      </LinkButton>
      <p>This is a demo: each one opens the same sample account.</p>
    </div>
  );
}
