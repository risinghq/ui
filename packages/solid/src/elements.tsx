// Solid parts for the display elements in the theme's elements.css. Each
// renders the data-slot markup that file styles; native attributes pass
// through to the outer element.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/code.css";
import "@risinghq/ui/theme/elements.css";
import "@risinghq/ui/theme/table.css";
import { Dynamic, type JSX } from "@solidjs/web";
import { For, Show, omit, createMemo } from "solid-js";

import { CopyButton } from "./copy-button.tsx";
import { Icon, type IconNode } from "./icon.tsx";
import { useWords } from "./words.tsx";

type Attrs<E> = JSX.HTMLAttributes<E>;

export type Tone =
  | "neutral"
  | "accent"
  | "info"
  | "success"
  | "warning"
  | "danger";

const tone = (t?: Tone) => (t === "neutral" ? undefined : t);

export type BadgeProps = Attrs<HTMLSpanElement> & { tone?: Tone };

export function Badge(props: BadgeProps) {
  const rest = omit(props, "tone");
  return <span {...rest} data-slot="badge" data-tone={tone(props.tone)} />;
}

/** A coloured dot before a short label. */
export function Status(props: BadgeProps) {
  const rest = omit(props, "tone");
  return <span {...rest} data-slot="status" data-tone={tone(props.tone)} />;
}

export function Count(props: Attrs<HTMLSpanElement>) {
  return <span {...props} data-slot="count" />;
}

export type Hue = "blue" | "orange" | "green" | "purple";

export type IconTileProps = Attrs<HTMLSpanElement> & {
  icon: IconNode;
  hue: Hue;
};

export function IconTile(props: IconTileProps) {
  const rest = omit(props, "icon", "hue");
  return (
    <span {...rest} data-slot="icon-tile" data-hue={props.hue}>
      <Icon icon={props.icon} />
    </span>
  );
}

export function Card(props: Attrs<HTMLElement>) {
  return <article {...props} data-slot="card" />;
}

export function CardHeader(props: Attrs<HTMLElement>) {
  return <header {...props} data-slot="card-header" />;
}

export type CardTitleProps = Attrs<HTMLHeadingElement> & {
  /** The heading level; 2 for a card directly under the page title. */
  level?: 2 | 3 | 4;
};

export function CardTitle(props: CardTitleProps) {
  const rest = omit(props, "level");
  return (
    <Dynamic
      component={`h${props.level ?? 3}`}
      {...rest}
      data-slot="card-title"
    />
  );
}

export function CardDescription(props: Attrs<HTMLParagraphElement>) {
  return <p {...props} data-slot="card-description" />;
}

export function CardContent(props: Attrs<HTMLDivElement>) {
  return <div {...props} data-slot="card-content" />;
}

/** A sunken strip across the bottom of the card, for actions or a summary. */
export function CardFooter(props: Attrs<HTMLElement>) {
  return <footer {...props} data-slot="card-footer" />;
}

export type StatCorner =
  | {
      delta?: JSX.Element;
      /** Colours the delta: up is success, down is danger. */
      trend?: "up" | "down";
      action?: undefined;
    }
  | { action: JSX.Element; delta?: undefined; trend?: undefined };

export type StatProps = Attrs<HTMLDivElement> & {
  label: JSX.Element;
  value: JSX.Element;
  icon?: IconNode;
  hue?: Hue;
  note?: JSX.Element;
  chart?: JSX.Element;
} & StatCorner;

export function Stat(props: StatProps) {
  const rest = omit(
    props,
    "label",
    "value",
    "icon",
    "hue",
    "note",
    "chart",
    "delta",
    "trend",
    "action",
  );
  return (
    <div {...rest} data-slot="stat" data-hue={props.hue}>
      <p data-slot="stat-label">
        <Show when={props.icon}>{(icon) => <Icon icon={icon()} />}</Show>
        {props.label}
      </p>
      <p data-slot="stat-value">{props.value}</p>
      <Show when={props.delta}>
        {(delta) => (
          <p data-slot="stat-delta" data-trend={props.trend}>
            {delta()}
          </p>
        )}
      </Show>
      <Show when={props.action}>
        {(action) => <div data-slot="stat-action">{action()}</div>}
      </Show>
      <Show when={props.note}>
        {(note) => <p data-slot="stat-note">{note()}</p>}
      </Show>
      <Show when={props.chart}>
        {(chart) => <div data-slot="stat-chart">{chart()}</div>}
      </Show>
    </div>
  );
}

/** A table that scrolls sideways inside its own box when the page is narrow.
 * With `stack`, each row of a narrow table becomes label and value lines, and
 * each cell names its column in data-label. A cell with data-align="end"
 * right-aligns, for numbers. */
export function Table(props: Attrs<HTMLTableElement> & { stack?: boolean }) {
  const rest = omit(props, "stack");
  return (
    <div data-slot="table-container" data-stack={props.stack ? "" : undefined}>
      <table {...rest} data-slot="table" />
    </div>
  );
}

export type EmptyStateProps = Omit<Attrs<HTMLDivElement>, "title"> & {
  icon?: JSX.Element;
  title: JSX.Element;
  description?: JSX.Element;
  actions?: JSX.Element;
};

export function EmptyState(props: EmptyStateProps) {
  const rest = omit(props, "icon", "title", "description", "actions");
  return (
    <div {...rest} data-slot="empty">
      <Show when={props.icon}>
        {(icon) => <div data-slot="empty-icon">{icon()}</div>}
      </Show>
      <h3 data-slot="empty-title">{props.title}</h3>
      <Show when={props.description}>
        {(description) => <p data-slot="empty-description">{description()}</p>}
      </Show>
      <Show when={props.actions}>
        {(actions) => <div data-slot="empty-actions">{actions()}</div>}
      </Show>
    </div>
  );
}

/** One line of placeholder; size it with style or a class. */
export function Skeleton(props: Attrs<HTMLSpanElement>) {
  return <span aria-hidden="true" {...props} data-slot="skeleton" />;
}

export function Spinner(props: Attrs<HTMLSpanElement> & { label?: string }) {
  const words = useWords();
  const rest = omit(props, "label");
  return (
    <span
      role="status"
      aria-label={props.label ?? words.loading}
      {...rest}
      data-slot="spinner"
    />
  );
}

export function Kbd(props: Attrs<HTMLElement>) {
  return <kbd {...props} data-slot="kbd" />;
}

/** Code in a mono box. It scrolls sideways, so it takes focus for the
 * keyboard. */
export function CodeBlock(props: Attrs<HTMLPreElement>) {
  return <pre tabindex="0" {...props} data-slot="code-block" />;
}

export type SnippetProps = Attrs<HTMLDivElement> & { code: string };

/** A shell command with a button that copies it. */
export function Snippet(props: SnippetProps) {
  const rest = omit(props, "code");
  return (
    <div {...rest} data-slot="snippet">
      <code>{props.code}</code>
      <CopyButton text={props.code} />
    </div>
  );
}

export type NoteProps = Omit<Attrs<HTMLDivElement>, "title"> & {
  tone?: Tone;
  title?: JSX.Element;
};

export function Note(props: NoteProps) {
  const rest = omit(props, "tone", "title", "children");
  return (
    <div role="note" {...rest} data-slot="note" data-tone={tone(props.tone)}>
      <Show when={props.title}>{(title) => <strong>{title()}</strong>}</Show>
      <p>{props.children}</p>
    </div>
  );
}

export type Crumb = { label: JSX.Element; href: string };

/** The trail to the current page; the last crumb is the current one. */
export function Breadcrumbs(
  props: Attrs<HTMLElement> & { items: readonly Crumb[] },
) {
  const words = useWords();
  const rest = omit(props, "items");
  const items = createMemo(() => props.items);
  return (
    <nav aria-label={words.breadcrumb} {...rest} data-slot="breadcrumbs">
      <ol>
        <For each={items()}>
          {(item, i) => (
            <li>
              <a
                href={item.href}
                aria-current={i() === items().length - 1 ? "page" : undefined}
              >
                {item.label}
              </a>
            </li>
          )}
        </For>
      </ol>
    </nav>
  );
}

export type Point = {
  title: string;
  text?: JSX.Element;
  /** A few muted words after the title. */
  tag?: string;
  icon?: IconNode;
  /** The page the whole point links to. */
  href?: string;
};

export type PointListProps = Attrs<HTMLUListElement> & {
  items: readonly Point[];
  /** The most columns a row takes; fewer fit on a narrow page. */
  columns?: 1 | 2 | 3 | 4;
  /** A border round each point, or a rule between the columns. */
  frame?: "none" | "card" | "rule";
  /** Counts the points and puts each number beside its words. */
  numbered?: boolean;
  level?: 2 | 3 | 4;
};

/** Short titled points, with no section or heading of their own. */
export function PointList(props: PointListProps) {
  const rest = omit(props, "items", "columns", "frame", "numbered", "level");
  return (
    <Dynamic
      component={(props.numbered ? "ol" : "ul") as "ul"}
      {...rest}
      data-slot="point-list"
      data-columns={props.columns ?? 1}
      data-frame={props.frame === "none" ? undefined : props.frame}
    >
      <For each={props.items}>
        {(item) => (
          <li data-slot="point">
            <Show when={item.icon}>{(icon) => <Icon icon={icon()} />}</Show>
            <Dynamic component={`h${props.level ?? 3}`}>
              <Show when={item.href} fallback={item.title}>
                {(href) => <a href={href()}>{item.title}</a>}
              </Show>
              <Show when={item.tag}>
                {" "}
                <span data-slot="point-tag">{item.tag}</span>
              </Show>
            </Dynamic>
            <Show when={item.text}>
              <p>{item.text}</p>
            </Show>
          </li>
        )}
      </For>
    </Dynamic>
  );
}

export type Description = { term: JSX.Element; detail: JSX.Element };

export function DescriptionList(
  props: Attrs<HTMLDListElement> & { items: readonly Description[] },
) {
  const rest = omit(props, "items");
  return (
    <dl {...rest} data-slot="description-list">
      <For each={props.items}>
        {(item) => (
          <div>
            <dt>{item.term}</dt>
            <dd>{item.detail}</dd>
          </div>
        )}
      </For>
    </dl>
  );
}
