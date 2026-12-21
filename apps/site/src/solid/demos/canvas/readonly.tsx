import { Canvas } from "@risinghq/ui/solid/canvas";

import { sketch } from "./sketch.ts";

export default function Readonly() {
  return <Canvas label="Release sketch" defaultValue={sketch} readonly />;
}
