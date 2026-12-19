import { LinkButton } from "@risinghq/ui/solid/button";
import { Toolbar } from "@risinghq/ui/solid/layout";

export default function Links() {
  return (
    <Toolbar>
      <LinkButton>Previous month</LinkButton>
      <LinkButton variant="primary" href="#links">
        Next month
      </LinkButton>
    </Toolbar>
  );
}
