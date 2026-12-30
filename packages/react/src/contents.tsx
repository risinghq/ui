// A rail of links to the sections of a page, painted by the theme's
// sheets. The behaviour is @risinghq/ui/contents.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/contents.css";
import { contents } from "@risinghq/ui/contents";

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
  className?: string;
};

export function Contents(props: ContentsProps) {
  const words = useWords();
  const { items, label = words.onThisPage, className } = props;
  return (
    // contents() reads the links once, so new links remount the nav.
    <nav
      key={items.map((item) => item.href).join(" ")}
      data-slot="contents"
      className={className}
      aria-label={label}
      ref={contents}
    >
      <p>{label}</p>
      <ul>
        {items.map((item) => (
          <li key={item.href} data-level={item.level === 3 ? "3" : undefined}>
            <a href={item.href}>{item.label}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
