import { render } from "@solidjs/web";

import { Canvas } from "../../src/canvas.tsx";

render(
  () => <Canvas label="Sketch" style={{ height: "400px" }} />,
  document.querySelector("#root")!,
);
