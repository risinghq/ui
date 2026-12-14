import { Button } from "@risinghq/ui/solid/button";
import { Toolbar } from "@risinghq/ui/solid/layout";

export default function Sizes() {
  return (
    <Toolbar>
      <Button size="sm">Small</Button>
      <Button>Default</Button>
      <Button size="lg">Large</Button>
    </Toolbar>
  );
}
