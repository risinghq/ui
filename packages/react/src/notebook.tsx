// An open book whose pages turn by a press, a swipe or the arrow keys. Painted
// by the theme's notebook.css and run by @risinghq/ui/notebook.

import { notebook, type Notebook as Handle } from "@risinghq/ui/notebook";

import "@risinghq/ui/theme/notebook.css";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

import { useWords } from "./words.tsx";

export type NotebookProps = {
  /** Names the book, such as "Diary". */
  label: string;
  /** Draws each page. An odd number gets an empty last page. */
  pages: (() => ReactNode)[];
  /** The pair of pages that is open, counted from 0. */
  spread?: number;
  /** The pair that is open at the start. */
  defaultSpread?: number;
  /** Runs with the pair of pages that a turn opens. */
  onSpreadChange?: (spread: number) => void;
  previousLabel?: string;
  nextLabel?: string;
  /** Says which pages are open. Defaults to "Pages 3 and 4 of 8". */
  status?: (left: number, count: number) => string;
  className?: string;
};

export function Notebook(props: NotebookProps) {
  const words = useWords();
  const {
    label,
    pages,
    spread,
    defaultSpread = 0,
    onSpreadChange,
    previousLabel = words.previousPages,
    nextLabel = words.nextPages,
    status = words.openPages,
    className,
  } = props;
  const root = useRef<HTMLDivElement>(null);
  const handle = useRef<Handle>(undefined);
  const options = useRef({ status, onSpreadChange });
  const [first] = useState(spread ?? defaultSpread);
  const count = Math.ceil(pages.length / 2) - 1;

  useEffect(() => {
    options.current = { status, onSpreadChange };
  });
  useEffect(() => {
    handle.current = notebook(root.current!, () => options.current);
    return () => handle.current?.stop();
    // The book finds its leaves when it starts.
    // oxlint-disable-next-line react/exhaustive-effect-dependencies
  }, [count]);
  useEffect(() => {
    if (spread !== undefined) handle.current?.set(spread);
  }, [spread]);

  return (
    <div
      data-slot="notebook"
      role="group"
      aria-label={label}
      className={className}
      ref={root}
    >
      <span data-slot="notebook-cover" />
      <span data-slot="notebook-ribbon" />
      <div data-slot="notebook-book">
        <div data-slot="notebook-page">{pages[0]?.()}</div>
        {Array.from({ length: count }, (_, index) => (
          <div
            key={index}
            data-slot="notebook-leaf"
            data-turned={index < first ? "" : undefined}
            style={{ "--index": index, "--count": count } as CSSProperties}
          >
            <div data-slot="notebook-page">{pages[index * 2 + 1]!()}</div>
            <div data-slot="notebook-page">{pages[index * 2 + 2]!()}</div>
          </div>
        ))}
        <div data-slot="notebook-page">{pages[count * 2 + 1]?.()}</div>
      </div>
      <button
        type="button"
        data-slot="notebook-turn"
        data-by="-1"
        aria-label={previousLabel}
      >
        <Chevron d="m15 5-7 7 7 7" />
      </button>
      <button
        type="button"
        data-slot="notebook-turn"
        data-by="1"
        aria-label={nextLabel}
      >
        <Chevron d="m9 5 7 7-7 7" />
      </button>
      <span data-slot="visually-hidden">
        <span data-slot="notebook-status" role="status" />
      </span>
    </div>
  );
}

const Chevron = ({ d }: { d: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={d} />
  </svg>
);
