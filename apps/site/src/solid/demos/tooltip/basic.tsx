import { Toolbar } from "@risinghq/ui/solid/layout";
import { Tooltip } from "@risinghq/ui/solid/tooltip";

export default function Basic() {
  return (
    <Toolbar>
      <Tooltip content="Saved two minutes ago">Saved</Tooltip>
      <Tooltip content="Shown below" side="bottom" variant="ghost">
        Below
      </Tooltip>
    </Toolbar>
  );
}
