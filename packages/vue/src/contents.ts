// Written by scripts/vue-from-solid.ts from packages/solid/src/contents.tsx.
// Change that file and run `bun run vue`.

// A rail of links to the sections of a page, painted by the theme's
// sheets. The behaviour is @risinghq/ui/contents.

import { contents } from "@risinghq/ui/contents";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/contents.css";
import { createEffect, createSignal, elementRef, h, part } from "./part.ts";
import { useWords } from "./words.ts";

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

export const Contents = part<ContentsProps>(
  "Contents",
  { props: ["items", "label"], booleans: [] },
  (props) => {
    const words = useWords();
    const label = () => props.label ?? words.onThisPage;
    const [nav, setNav] = createSignal<HTMLElement>();
    // contents() reads the links once, so it starts again when they change.
    createEffect(
      () => [nav(), props.items.map((item) => item.href).join(" ")] as const,
      ([el]) => (el ? contents(el) : undefined),
    );

    return () =>
      h(
        "nav",
        {
          "data-slot": "contents",
          class: props.class,
          "aria-label": label(),
          ref: elementRef(setNav),
        },
        [
          h("p", null, [label()]),
          h("ul", null, [
            props.items.map((item) =>
              h("li", { "data-level": item.level === 3 ? "3" : undefined }, [
                h("a", { href: item.href }, [item.label]),
              ]),
            ),
          ]),
        ],
      );
  },
);
