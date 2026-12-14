import { Button } from "@risinghq/ui/solid/button";
import { Toolbar } from "@risinghq/ui/solid/layout";

const save = () => new Promise((done) => setTimeout(done, 1500));

export default function Pending() {
  return (
    <Toolbar>
      <Button variant="primary" onClick={save}>
        Save
      </Button>
      <Button disabled>Disabled</Button>
    </Toolbar>
  );
}
