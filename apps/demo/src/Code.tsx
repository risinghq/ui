import { CopyButton } from "@risinghq/ui/solid/copy-button";
import { For, Show } from "solid-js";

import "./code.css";

const split = (code: string) =>
  code.split("\n").map((line) => {
    const [, pad, key, value] = line.match(/^(\s*)("[^"]+")(:.*)$/) ?? [];
    return { pad: pad ?? "", key, rest: key ? value : line };
  });

/** A code window. Keys stand out from values. */
export function Code(props: { code: string; title: string; copy?: boolean }) {
  return (
    <figure class="frame code">
      <figcaption>
        <span class="tag">{props.title}</span>
        <Show when={props.copy}>
          <CopyButton text={props.code} />
        </Show>
      </figcaption>
      <pre tabindex="0">
        <code>
          <For each={split(props.code)}>
            {(line, i) => (
              <>
                {i() > 0 ? "\n" : ""}
                {line.pad}
                <Show when={line.key}>
                  <b>{line.key}</b>
                </Show>
                {line.rest}
              </>
            )}
          </For>
        </code>
      </pre>
    </figure>
  );
}
