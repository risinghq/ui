import {
  Flow,
  FlowAdd,
  FlowCanvas,
  FlowFit,
  FlowRedo,
  FlowTidy,
  FlowTools,
  FlowUndo,
  type FlowGraph,
  type FlowNode,
} from "@risinghq/ui/solid/flow";
import { createSignal, type Accessor } from "solid-js";

type Step = { run: string };

const start: FlowGraph<Step> = {
  nodes: [
    {
      id: "tag",
      label: "Tag pushed",
      inputs: [],
      data: { run: "git push --tags" },
    },
    {
      id: "check",
      label: "Check",
      outputs: [
        { id: "pass", label: "Pass" },
        { id: "fail", label: "Fail" },
      ],
      data: { run: "bun run check" },
    },
    {
      id: "publish",
      label: "Publish",
      outputs: [],
      data: { run: "npm publish" },
    },
    { id: "stop", label: "Stop", outputs: [], data: { run: "exit 1" } },
  ],
  edges: [
    { id: "a", from: "tag", to: "check" },
    { id: "b", from: "check", fromPort: "pass", to: "publish" },
    { id: "c", from: "check", fromPort: "fail", to: "stop" },
  ],
};

export default function Release() {
  const [graph, setGraph] = createSignal(start);
  return (
    <>
      <Flow label="Release workflow" value={graph()} onValueChange={setGraph}>
        <FlowCanvas>
          {(node: Accessor<FlowNode<Step>>) => (
            <>
              <strong>{node().label}</strong>
              <code>{node().data?.run}</code>
            </>
          )}
        </FlowCanvas>
        <FlowTools>
          <FlowUndo />
          <FlowRedo />
          <FlowTidy />
          <FlowFit />
          <FlowAdd<Step>
            node={() => ({ label: "Notify", data: { run: "bun run notify" } })}
          >
            Add a step
          </FlowAdd>
        </FlowTools>
      </Flow>
      <p>
        {graph().nodes.length} steps, {graph().edges.length} connections
      </p>
    </>
  );
}
