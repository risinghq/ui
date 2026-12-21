import { Canvas } from "@risinghq/ui/solid/canvas";

import { sketch } from "./sketch.ts";

export default function Basic() {
  return <Canvas label="Release sketch" defaultValue={sketch} />;
}
