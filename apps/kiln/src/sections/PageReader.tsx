import { scramble } from "@risinghq/ui/scramble";
import { Code } from "@risinghq/ui/solid/code";
import { Tabs } from "@risinghq/ui/solid/disclosure";
import { Badge } from "@risinghq/ui/solid/elements";
import { For, createEffect, createSignal } from "solid-js";

import { pages } from "../data/scrape.ts";

const count = new Intl.NumberFormat("en-US");

/** The Markdown, decoded from noise when its tab opens. */
function Result(props: { text: string; active: boolean }) {
  const [value, setValue] = createSignal<HTMLElement>();
  createEffect(
    () => ({ el: value(), active: props.active, text: props.text }),
    ({ el, active, text }) =>
      el && active ? scramble(el, text, { duration: 900 }) : undefined,
  );
  return (
    <>
      <pre class="ui-visually-hidden">{props.text}</pre>
      <pre class="reader-markdown" aria-hidden="true" ref={setValue}>
        {props.text}
      </pre>
    </>
  );
}

/** A page's source beside the Markdown Kiln makes of it, a tab per page. */
export function PageReader() {
  const [open, setOpen] = createSignal<string | null>(pages[0]!.value);
  return (
    <div class="window reader">
      <Tabs
        label="Pages"
        onValueChange={(value) => setOpen(value)}
        items={pages.map((page) => ({
          value: page.value,
          label: page.label,
          content: (
            <>
              <div class="window-bar">
                <span>{page.host}</span>
                <Badge tone="success">200 OK</Badge>
              </div>
              <div class="reader-pair">
                <section>
                  <h2>Raw HTML</h2>
                  <Code code={page.html} lang="html" start={1} />
                  <p>{count.format(page.before)} tokens</p>
                </section>
                <section>
                  <h2>Markdown from Kiln</h2>
                  <Result text={page.markdown} active={open() === page.value} />
                  <p>
                    <b>{count.format(page.after)} tokens</b>
                  </p>
                </section>
              </div>
            </>
          ),
        }))}
      />
    </div>
  );
}

/** Tokens a model reads for each page, raw and through Kiln. */
export function TokenBars() {
  const most = Math.max(...pages.map((page) => page.before));
  return (
    <div class="token-bars">
      <For each={pages}>
        {(page) => (
          <div>
            <h4>{page.label}</h4>
            <p>
              <span
                style={{ "inline-size": `${(page.before / most) * 100}%` }}
              />
              {count.format(page.before)}
            </p>
            <p data-kiln="">
              <span
                style={{ "inline-size": `${(page.after / most) * 100}%` }}
              />
              {count.format(page.after)}
            </p>
          </div>
        )}
      </For>
    </div>
  );
}
