import { Button } from "@risinghq/ui/solid/button";
import { Toolbar } from "@risinghq/ui/solid/layout";

export default function Variants() {
  return (
    <Toolbar>
      <Button variant="primary">Publish</Button>
      <Button>Save draft</Button>
      <Button variant="ghost">Cancel</Button>
      <Button variant="danger">Delete</Button>
    </Toolbar>
  );
}
