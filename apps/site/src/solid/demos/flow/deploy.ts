import type { FlowGraph } from "@risinghq/ui/flow";

/** How this site ships: the steps of its deploy workflow. */
export const deploy: FlowGraph = {
  nodes: [
    { id: "install", label: "Install", inputs: [] },
    { id: "lint", label: "Lint" },
    { id: "types", label: "Check types" },
    { id: "test", label: "Test" },
    { id: "build", label: "Build" },
    { id: "deploy", label: "Deploy", outputs: [] },
  ],
  edges: [
    { id: "install-lint", from: "install", to: "lint" },
    { id: "install-types", from: "install", to: "types" },
    { id: "install-test", from: "install", to: "test" },
    { id: "lint-build", from: "lint", to: "build" },
    { id: "types-build", from: "types", to: "build" },
    { id: "test-build", from: "test", to: "build" },
    { id: "build-deploy", from: "build", to: "deploy" },
  ],
};
