import { Menu } from "@risinghq/ui/solid/menu";
import { createSignal } from "solid-js";

import { commands } from "../data/site.ts";

const ways = [
  { value: "prompt", label: "Prompt for any agent" },
  { value: "mcp", label: "MCP server command" },
  { value: "cli", label: "CLI sign-in command" },
] as const;

/** Copies the setup for the way an agent connects. */
export function ConnectMenu() {
  const [copied, setCopied] = createSignal("");

  async function copy(value: string) {
    const way = ways.find((item) => item.value === value);
    if (!way) return;
    await navigator.clipboard.writeText(commands[way.value]);
    setCopied(`${way.label} copied`);
  }

  return (
    <>
      <Menu
        label="Connect your agent"
        items={[
          {
            type: "group",
            label: "Copy the setup",
            items: ways.map((way) => ({ value: way.value, label: way.label })),
          },
        ]}
        onAction={(value) => void copy(value)}
      />
      <span class="hero-status" role="status">
        {copied()}
      </span>
    </>
  );
}
