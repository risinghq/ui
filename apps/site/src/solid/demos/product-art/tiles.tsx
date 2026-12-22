import {
  AppWindow,
  CardStack,
  FeatureGrid,
  FeatureTile,
  IconWall,
  Orbit,
  Vignette,
} from "@risinghq/ui/solid/art";
import { Code } from "@risinghq/ui/solid/code";
import { Badge } from "@risinghq/ui/solid/elements";
import { Icon } from "@risinghq/ui/solid/icon";
import {
  Bell,
  Cloud,
  Database,
  FileText,
  Globe,
  Inbox,
  Mail,
  MessageCircle,
  Phone,
  Zap,
} from "lucide";

const change = `const total = sum(lines);
return round(total);
return round(total * rate);`;

export default function Tiles() {
  return (
    <FeatureGrid>
      <FeatureTile
        span={2}
        title="Review."
        text="Read a change beside the issue it came from."
        href="/patterns/landing/"
        badge={<Badge tone="accent">Beta</Badge>}
      >
        <Vignette
          label="A window with one line removed and one added."
          width={640}
          height={190}
          fade="right"
        >
          <AppWindow dots title="total.ts" actions={<Icon icon={Bell} />}>
            <Code
              lang="ts"
              start={24}
              code={change}
              marks={{ 2: "remove", 3: "add" }}
            />
          </AppWindow>
        </Vignette>
      </FeatureTile>
      <FeatureTile title="Inbox." text="Every request, wherever it was asked.">
        <IconWall
          label="Tiles for mail, phone and chat around an inbox."
          rows={[
            [Mail, Phone, Cloud],
            [MessageCircle, Globe, Bell, FileText],
            [Zap, Database, Mail],
          ]}
          center={<Icon icon={Inbox} />}
        />
      </FeatureTile>
      <FeatureTile title="Formats." text="One reader for every file.">
        <Orbit
          label="File types that circle a document."
          center={<Icon icon={FileText} width="32" height="32" />}
          rings={[
            ["PDF", "CSV", "XLS", "DOC", "TXT"],
            [Globe, Database, Mail],
          ]}
        />
      </FeatureTile>
      <FeatureTile
        span={2}
        title="Specs."
        text="The newest version sits on top."
      >
        <Vignette
          label="A spec on a stack of older ones."
          width={320}
          height={150}
        >
          <CardStack behind={3} style={{ width: "220px", margin: "24px auto" }}>
            <strong>Offline receipts</strong>
            <p>Close a sale while the till has no connection.</p>
          </CardStack>
        </Vignette>
      </FeatureTile>
    </FeatureGrid>
  );
}
