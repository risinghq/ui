import { Button } from "@risinghq/ui/solid/button";
import { TextField } from "@risinghq/ui/solid/field";

import { href } from "./data/plans.ts";

/** The email step of log-in and sign-up. It opens the demo workspace. */
export function EmailStep() {
  return (
    <form
      class="auth-actions"
      onSubmit={(event) => {
        event.preventDefault();
        location.assign(href.app);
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
    </form>
  );
}
