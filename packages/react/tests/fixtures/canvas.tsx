import { createRoot } from "react-dom/client";

import { Canvas } from "../../src/canvas.tsx";

createRoot(document.querySelector("#root")!).render(
  <Canvas label="Sketch" style={{ height: "400px" }} />,
);
