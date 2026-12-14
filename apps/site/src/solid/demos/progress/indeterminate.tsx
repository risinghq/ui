import { Progress } from "@risinghq/ui/solid/range";

export default function Indeterminate() {
  return <Progress label="Connecting" value={null} />;
}
