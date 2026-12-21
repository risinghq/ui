import { Flow } from "@risinghq/ui/solid/flow";

import { deploy } from "./deploy.ts";

export default function Readonly() {
  return <Flow label="Deploy workflow" value={deploy} readonly />;
}
