// A rail of links to the sections of a page, painted by the theme's
// sheets. The behaviour is @risinghq/ui/contents.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/contents.css";
import { contents } from "@risinghq/ui/contents";
import { For, createEffect, createSignal } from "solid-js";

import { useWords } from "./words.tsx";

export type ContentsItem = {
  /** The section's anchor, such as "#pricing". */
  href: string;
  label: string;
  /** 3 indents a subsection. */
  level?: 2 | 3;
};

export type ContentsProps = {
  items: ContentsItem[];
  /** Names the rail and heads it. */
  label?: string;
  class?: string;
};

export function Contents(props: ContentsProps) {
  const words = useWords();
  const label = () => props.label ?? words.onThisPage;
  const [nav, setNav] = createSignal<HTMLElement>();
  // contents() reads the links once, so it starts again when they change.
  createEffect(
    () => [nav(), props.items.map((item) => item.href).join(" ")] as const,
    ([el]) => (el ? contents(el) : undefined),
  );

  return (
    <nav
      data-slot="contents"
      class={props.class}
      aria-label={label()}
      ref={setNav}
    >
      <p>{label()}</p>
      <ul>
        <For each={props.items}>
          {(item) => (
            <li data-level={item.level === 3 ? "3" : undefined}>
              <a href={item.href}>{item.label}</a>
            </li>
          )}
        </For>
      </ul>
    </nav>
  );
}
