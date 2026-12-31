import { Code } from "@risinghq/ui/solid/code";
import { CopyButton } from "@risinghq/ui/solid/copy-button";
import { Tabs } from "@risinghq/ui/solid/disclosure";
import { Badge } from "@risinghq/ui/solid/elements";

import { output, samples } from "./data/home.ts";

/** One scrape call in four languages, beside the JSON it returns. */
export function CodeTabs() {
  return (
    <div class="code-pair">
      <div class="code-ask">
        <Tabs
          label="Language"
          items={samples.map((sample) => ({
            value: sample.value,
            label: sample.label,
            content: (
              <div class="code-sample">
                <Code code={sample.code} lang={sample.lang} start={1} />
                <CopyButton text={sample.code} />
              </div>
            ),
          }))}
        />
      </div>
      <div class="code-answer">
        <div class="window">
          <div class="window-bar">
            <span>Response</span>
            <Badge tone="success">200 OK</Badge>
          </div>
          <Code code={output} lang="json" start={1} />
        </div>
      </div>
    </div>
  );
}
