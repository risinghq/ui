import type { CanvasScene } from "@risinghq/ui/canvas";
import {
  Canvas,
  CanvasActions,
  CanvasBoard,
  CanvasColors,
  CanvasExport,
  CanvasRedo,
  CanvasToolButton,
  CanvasTools,
  CanvasUndo,
} from "@risinghq/ui/solid/canvas";
import { createSignal } from "solid-js";

export default function Toolbar() {
  const [scene, setScene] = createSignal<CanvasScene>({ shapes: [] });
  return (
    <div>
      <Canvas
        label="Signature"
        value={scene()}
        onValueChange={setScene}
        tools={["draw", "hand"]}
        defaultTool="draw"
        palette={["ink", "blue"]}
        style={{ "--canvas-height": "16rem" }}
      >
        <CanvasBoard />
        <CanvasTools>
          <CanvasToolButton value="draw" />
          <CanvasToolButton value="hand" />
          <CanvasColors />
        </CanvasTools>
        <CanvasActions>
          <CanvasUndo />
          <CanvasRedo />
          <CanvasExport />
        </CanvasActions>
      </Canvas>
      <p>
        {scene().shapes.length}{" "}
        {scene().shapes.length === 1 ? "stroke" : "strokes"}
      </p>
    </div>
  );
}
