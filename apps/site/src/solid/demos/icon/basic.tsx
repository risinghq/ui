import { Button } from "@risinghq/ui/solid/button";
import { Icon } from "@risinghq/ui/solid/icon";
import { Toolbar } from "@risinghq/ui/solid/layout";
import { ArrowRight, Download, Settings } from "lucide";

export default function Basic() {
  return (
    <Toolbar>
      <Button>
        <Icon icon={Download} />
        Export
      </Button>
      <Button aria-label="Settings">
        <Icon icon={Settings} />
      </Button>
      <Button variant="primary">
        Continue
        <Icon icon={ArrowRight} />
      </Button>
    </Toolbar>
  );
}
