import { Tabs } from "@risinghq/ui/solid/disclosure";
import { Snippet } from "@risinghq/ui/solid/elements";

import { commands } from "./data/site.ts";

const ways = [
  {
    value: "prompt",
    label: "Prompt",
    note: "Paste this into your agent. It installs Kiln and signs in.",
    code: commands.prompt,
  },
  {
    value: "mcp",
    label: "MCP",
    note: "Add the server to any MCP client.",
    code: commands.mcp,
  },
  {
    value: "cli",
    label: "CLI",
    note: "Sign in from a terminal, then call any endpoint.",
    code: commands.cli,
  },
];

/** The two ways to connect: one command, or a skill file the agent reads. */
export function Connect() {
  return (
    <div class="cells">
      <div>
        <h3>One command</h3>
        <p>Pick how your tools talk to Kiln.</p>
        <div class="connect">
          <Tabs
            label="Install"
            items={ways.map((way) => ({
              value: way.value,
              label: way.label,
              content: (
                <div class="connect-way">
                  <p>{way.note}</p>
                  <Snippet code={way.code} />
                </div>
              ),
            }))}
          />
        </div>
      </div>
      <div>
        <h3>Agent onboarding</h3>
        <p>An agent fetches one file and sets itself up.</p>
        <div class="connect">
          <Snippet code={commands.skill} />
        </div>
      </div>
    </div>
  );
}
