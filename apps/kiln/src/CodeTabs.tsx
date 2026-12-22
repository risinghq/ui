import { Tabs } from "@risinghq/ui/solid/disclosure";
import { CopyButton } from "@risinghq/ui/solid/docs";
import { CodeBlock } from "@risinghq/ui/solid/elements";

import { output, samples } from "./data/home.ts";

/** One scrape call in four languages, beside the JSON it returns. */
export function CodeTabs() {
  return (
    <div class="code-pair">
      <div class="window">
        <Tabs
          label="Language"
          items={samples.map((sample) => ({
            value: sample.value,
            label: sample.label,
            content: (
              <div class="code-sample">
                <CodeBlock class="mono">{sample.code}</CodeBlock>
                <CopyButton text={sample.code} />
              </div>
            ),
          }))}
        />
      </div>
      <div class="window">
        <div class="window-bar">
          <span>Response</span>
        </div>
        <CodeBlock class="mono">{output}</CodeBlock>
      </div>
    </div>
  );
}
