// React parts for the display elements in the theme's elements.css. Each
// renders the data-slot markup that file styles; native attributes pass
// through to the outer element.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/code.css";
import "@risinghq/ui/theme/elements.css";
import "@risinghq/ui/theme/table.css";
import type { ComponentProps, ReactNode } from "react";

import { CopyButton } from "./copy-button.tsx";
import { Icon, type IconNode } from "./icon.tsx";
import { useWords } from "./words.tsx";

export type Tone =
  | "neutral"
  | "accent"
  | "info"
  | "success"
  | "warning"
  | "danger";

const tone = (t?: Tone) => (t === "neutral" ? undefined : t);

export type BadgeProps = ComponentProps<"span"> & { tone?: Tone };

export function Badge({ tone: t, ...rest }: BadgeProps) {
  return <span {...rest} data-slot="badge" data-tone={tone(t)} />;
}

/** A coloured dot before a short label. */
export function Status({ tone: t, ...rest }: BadgeProps) {
  return <span {...rest} data-slot="status" data-tone={tone(t)} />;
}

export function Count(props: ComponentProps<"span">) {
  return <span {...props} data-slot="count" />;
}

export type Hue = "blue" | "orange" | "green" | "purple";

export type IconTileProps = ComponentProps<"span"> & {
  icon: IconNode;
  hue: Hue;
};

export function IconTile({ icon, hue, ...rest }: IconTileProps) {
  return (
    <span {...rest} data-slot="icon-tile" data-hue={hue}>
      <Icon icon={icon} />
    </span>
  );
}

export function Card(props: ComponentProps<"article">) {
  return <article {...props} data-slot="card" />;
}

export function CardHeader(props: ComponentProps<"header">) {
  return <header {...props} data-slot="card-header" />;
}

export type CardTitleProps = ComponentProps<"h3"> & {
  /** The heading level; 2 for a card directly under the page title. */
  level?: 2 | 3 | 4;
};

export function CardTitle({ level = 3, ...rest }: CardTitleProps) {
  const H = `h${level}` as const;
  return <H {...rest} data-slot="card-title" />;
}

export function CardDescription(props: ComponentProps<"p">) {
  return <p {...props} data-slot="card-description" />;
}

export function CardContent(props: ComponentProps<"div">) {
  return <div {...props} data-slot="card-content" />;
}

/** A sunken strip across the bottom of the card, for actions or a summary. */
export function CardFooter(props: ComponentProps<"footer">) {
  return <footer {...props} data-slot="card-footer" />;
}

export type StatCorner =
  | {
      delta?: ReactNode;
      /** Colours the delta: up is success, down is danger. */
      trend?: "up" | "down";
      action?: undefined;
    }
  | { action: ReactNode; delta?: undefined; trend?: undefined };

export type StatProps = ComponentProps<"div"> & {
  label: ReactNode;
  value: ReactNode;
  icon?: IconNode;
  hue?: Hue;
  note?: ReactNode;
  chart?: ReactNode;
} & StatCorner;

export function Stat({
  label,
  value,
  icon,
  hue,
  note,
  chart,
  delta,
  trend,
  action,
  ...rest
}: StatProps) {
  return (
    <div {...rest} data-slot="stat" data-hue={hue}>
      <p data-slot="stat-label">
        {icon ? <Icon icon={icon} /> : null}
        {label}
      </p>
      <p data-slot="stat-value">{value}</p>
      {delta ? (
        <p data-slot="stat-delta" data-trend={trend}>
          {delta}
        </p>
      ) : null}
      {action ? <div data-slot="stat-action">{action}</div> : null}
      {note ? <p data-slot="stat-note">{note}</p> : null}
      {chart ? <div data-slot="stat-chart">{chart}</div> : null}
    </div>
  );
}

/** A table that scrolls sideways inside its own box when the page is narrow.
 * With `stack`, each row of a narrow table becomes label and value lines, and
 * each cell names its column in data-label. A cell with data-align="end"
 * right-aligns, for numbers. */
export function Table({
  stack,
  ...rest
}: ComponentProps<"table"> & { stack?: boolean }) {
  return (
    <div data-slot="table-container" data-stack={stack ? "" : undefined}>
      <table {...rest} data-slot="table" />
    </div>
  );
}

export type EmptyStateProps = Omit<ComponentProps<"div">, "title"> & {
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
};

export function EmptyState({
  icon,
  title,
  description,
  actions,
  ...rest
}: EmptyStateProps) {
  return (
    <div {...rest} data-slot="empty">
      {icon ? <div data-slot="empty-icon">{icon}</div> : null}
      <h3 data-slot="empty-title">{title}</h3>
      {description ? <p data-slot="empty-description">{description}</p> : null}
      {actions ? <div data-slot="empty-actions">{actions}</div> : null}
    </div>
  );
}

/** One line of placeholder; size it with style or a class. */
export function Skeleton(props: ComponentProps<"span">) {
  return <span aria-hidden="true" {...props} data-slot="skeleton" />;
}

export function Spinner(props: ComponentProps<"span"> & { label?: string }) {
  const words = useWords();
  const { label = words.loading, ...rest } = props;
  return (
    <span role="status" aria-label={label} {...rest} data-slot="spinner" />
  );
}

export function Kbd(props: ComponentProps<"kbd">) {
  return <kbd {...props} data-slot="kbd" />;
}

/** Code in a mono box. It scrolls sideways, so it takes focus for the
 * keyboard. */
export function CodeBlock(props: ComponentProps<"pre">) {
  return <pre tabIndex={0} {...props} data-slot="code-block" />;
}

export type SnippetProps = ComponentProps<"div"> & { code: string };

/** A shell command with a button that copies it. */
export function Snippet({ code, ...rest }: SnippetProps) {
  return (
    <div {...rest} data-slot="snippet">
      <code>{code}</code>
      <CopyButton text={code} />
    </div>
  );
}

export type NoteProps = Omit<ComponentProps<"div">, "title"> & {
  tone?: Tone;
  title?: ReactNode;
};

export function Note({ tone: t, title, children, ...rest }: NoteProps) {
  return (
    <div role="note" {...rest} data-slot="note" data-tone={tone(t)}>
      {title ? <strong>{title}</strong> : null}
      <p>{children}</p>
    </div>
  );
}

export type Crumb = { label: ReactNode; href: string };

/** The trail to the current page; the last crumb is the current one. */
export function Breadcrumbs({
  items,
  ...rest
}: ComponentProps<"nav"> & { items: readonly Crumb[] }) {
  const words = useWords();
  return (
    <nav aria-label={words.breadcrumb} {...rest} data-slot="breadcrumbs">
      <ol>
        {items.map((item, i) => (
          <li key={item.href}>
            <a
              href={item.href}
              aria-current={i === items.length - 1 ? "page" : undefined}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export type Point = {
  title: string;
  text?: ReactNode;
  /** A few muted words after the title. */
  tag?: string;
  icon?: IconNode;
  /** The page the whole point links to. */
  href?: string;
};

export type PointListProps = Omit<ComponentProps<"ul">, "ref"> & {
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
export function PointList({
  items,
  columns = 1,
  frame = "none",
  numbered,
  level = 3,
  ...rest
}: PointListProps) {
  const List = numbered ? "ol" : "ul";
  const Title = `h${level}` as const;
  return (
    <List
      {...rest}
      data-slot="point-list"
      data-columns={columns}
      data-frame={frame === "none" ? undefined : frame}
    >
      {items.map((item) => (
        <li key={item.title} data-slot="point">
          {item.icon && <Icon icon={item.icon} />}
          <Title>
            {item.href ? <a href={item.href}>{item.title}</a> : item.title}
            {item.tag && (
              <>
                {" "}
                <span data-slot="point-tag">{item.tag}</span>
              </>
            )}
          </Title>
          {item.text && <p>{item.text}</p>}
        </li>
      ))}
    </List>
  );
}

export type Description = { term: ReactNode; detail: ReactNode };

export function DescriptionList({
  items,
  ...rest
}: ComponentProps<"dl"> & { items: readonly Description[] }) {
  return (
    <dl {...rest} data-slot="description-list">
      {items.map((item, i) => (
        <div key={i}>
          <dt>{item.term}</dt>
          <dd>{item.detail}</dd>
        </div>
      ))}
    </dl>
  );
}
