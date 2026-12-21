import { Flow } from "@risinghq/ui/solid/flow";

import { deploy } from "./deploy.ts";

export default function Basic() {
  return <Flow label="Deploy workflow" defaultValue={deploy} />;
}
