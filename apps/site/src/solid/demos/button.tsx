import { Button } from "@risinghq/ui/solid/button";
import { Demo } from "@risinghq/ui/solid/docs";
import { Toolbar } from "@risinghq/ui/solid/layout";

export function Buttons() {
  return (
    <Demo title="Button">
      <Toolbar>
        <Button variant="primary">Publish</Button>
        <Button>Save draft</Button>
        <Button variant="ghost">Cancel</Button>
        <Button variant="danger">Delete</Button>
        <Button disabled>Disabled</Button>
      </Toolbar>
      <Toolbar>
        <Button size="sm">Small</Button>
        <Button>Default</Button>
        <Button size="lg">Large</Button>
      </Toolbar>
    </Demo>
  );
}
