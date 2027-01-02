import { IconTile } from "@risinghq/ui/solid/elements";
import { Box, Globe, Megaphone, Smartphone } from "lucide";

export default function Basic() {
  return (
    <div class="ui-cluster">
      <IconTile icon={Globe} hue="blue" />
      <span>Website</span>
      <IconTile icon={Megaphone} hue="orange" />
      <span>Campaigns</span>
      <IconTile icon={Smartphone} hue="purple" />
      <span>Mobile app</span>
      <IconTile icon={Box} hue="green" />
      <span>Inventory</span>
    </div>
  );
}
