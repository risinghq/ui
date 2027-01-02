// Vue parts for the display elements in the theme's elements.css. Each
// renders the data-slot markup that file styles; native attributes pass
// through to the outer element.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/code.css";
import "@risinghq/ui/theme/elements.css";
import "@risinghq/ui/theme/table.css";
import { h, ref } from "vue";

import {
  component,
  slotted,
  stateful,
  type Attrs,
  type Child,
} from "./component.ts";
import { Icon, type IconNode } from "./icon.ts";
import { useWords } from "./words.ts";

export type Tone =
  | "neutral"
  | "accent"
  | "info"
  | "success"
  | "warning"
  | "danger";

const tone = (t?: Tone) => (t === "neutral" ? undefined : t);

export type BadgeProps = Attrs & { tone?: Tone };

export const Badge = component<BadgeProps>(({ tone: t, ...rest }, { slots }) =>
  h(
    "span",
    { ...rest, "data-slot": "badge", "data-tone": tone(t) },
    slots.default?.(),
  ),
);

/** A coloured dot before a short label. */
export const Status = component<BadgeProps>(({ tone: t, ...rest }, { slots }) =>
  h(
    "span",
    { ...rest, "data-slot": "status", "data-tone": tone(t) },
    slots.default?.(),
  ),
);

export const Count = slotted("span", "count");

export type Hue = "blue" | "orange" | "green" | "purple";

export type IconTileProps = Attrs & { icon: IconNode; hue: Hue };

export const IconTile = component<IconTileProps>(({ icon, hue, ...rest }) =>
  h("span", { ...rest, "data-slot": "icon-tile", "data-hue": hue }, [
    h(Icon, { icon }),
  ]),
);

export const Card = slotted("article", "card");
export const CardHeader = slotted("header", "card-header");

export type CardTitleProps = Attrs & {
  /** The heading level; 2 for a card directly under the page title. */
  level?: 2 | 3 | 4;
};

export const CardTitle = component<CardTitleProps>(
  ({ level = 3, ...rest }, { slots }) =>
    h(`h${level}`, { ...rest, "data-slot": "card-title" }, slots.default?.()),
);

export const CardDescription = slotted("p", "card-description");
export const CardContent = slotted("div", "card-content");
/** A sunken strip across the bottom of the card, for actions or a summary. */
export const CardFooter = slotted("footer", "card-footer");

export type StatCorner =
  | {
      delta?: Child;
      /** Colours the delta: up is success, down is danger. */
      trend?: "up" | "down";
      action?: undefined;
    }
  | { action: Child; delta?: undefined; trend?: undefined };

export type StatProps = Attrs & {
  label: Child;
  value: Child;
  icon?: IconNode;
  hue?: Hue;
  note?: Child;
  chart?: Child;
} & StatCorner;

export const Stat = component<StatProps>(
  ({ label, value, icon, hue, note, chart, delta, trend, action, ...rest }) =>
    h("div", { ...rest, "data-slot": "stat", "data-hue": hue }, [
      h("p", { "data-slot": "stat-label" }, [
        icon ? h(Icon, { icon }) : null,
        label,
      ]),
      h("p", { "data-slot": "stat-value" }, [value]),
      delta
        ? h("p", { "data-slot": "stat-delta", "data-trend": trend }, [delta])
        : null,
      action ? h("div", { "data-slot": "stat-action" }, [action]) : null,
      note ? h("p", { "data-slot": "stat-note" }, [note]) : null,
      chart ? h("div", { "data-slot": "stat-chart" }, [chart]) : null,
    ]),
);

/** A table that scrolls sideways inside its own box when the page is narrow.
 * With `stack`, each row of a narrow table becomes label and value lines, and
 * each cell names its column in data-label. A cell with data-align="end"
 * right-aligns, for numbers. */
export const Table = component<Attrs & { stack?: boolean }>(
  ({ stack, ...rest }, { slots }) =>
    h(
      "div",
      { "data-slot": "table-container", "data-stack": stack ? "" : undefined },
      [h("table", { ...rest, "data-slot": "table" }, slots.default?.())],
    ),
  ["stack"],
);

export type EmptyStateProps = Omit<Attrs, "title"> & {
  icon?: Child;
  title: Child;
  description?: Child;
  actions?: Child;
};

export const EmptyState = component<EmptyStateProps>(
  ({ icon, title, description, actions, ...rest }) =>
    h("div", { ...rest, "data-slot": "empty" }, [
      icon ? h("div", { "data-slot": "empty-icon" }, [icon]) : null,
      h("h3", { "data-slot": "empty-title" }, [title]),
      description
        ? h("p", { "data-slot": "empty-description" }, [description])
        : null,
      actions ? h("div", { "data-slot": "empty-actions" }, [actions]) : null,
    ]),
);

/** One line of placeholder; size it with style or a class. */
export const Skeleton = component<Attrs>((props) =>
  h("span", { "aria-hidden": "true", ...props, "data-slot": "skeleton" }),
);

export const Spinner = component<Attrs & { label?: string }>(
  ({ label = useWords().loading, ...rest }) =>
    h("span", {
      role: "status",
      "aria-label": label,
      ...rest,
      "data-slot": "spinner",
    }),
);

export const Kbd = slotted("kbd", "kbd");

/** Code in a mono box. It scrolls sideways, so it takes focus for the
 * keyboard. */
export const CodeBlock = component<Attrs>((props, { slots }) =>
  h(
    "pre",
    { tabindex: 0, ...props, "data-slot": "code-block" },
    slots.default?.(),
  ),
);

export type SnippetProps = Attrs & { code: string };

/** A shell command with a button that copies it. */
export const Snippet = stateful<SnippetProps>("Snippet", (props) => {
  const words = useWords();
  const copied = ref(false);
  // The time of the last copy; a reset only clears the copy that scheduled it,
  // so a second click keeps the label for its own full interval.
  let last = 0;
  const copy = async () => {
    await navigator.clipboard.writeText(props().code);
    const at = performance.now();
    last = at;
    copied.value = true;
    setTimeout(() => {
      if (last === at) copied.value = false;
    }, 1500);
  };
  return () => {
    const { code, ...rest } = props();
    return h("div", { ...rest, "data-slot": "snippet" }, [
      h("code", code),
      h(
        "button",
        {
          type: "button",
          "data-slot": "button",
          "data-variant": "ghost",
          "data-size": "sm",
          onClick: copy,
        },
        copied.value ? words.copied : words.copy,
      ),
    ]);
  };
});

export type NoteProps = Omit<Attrs, "title"> & { tone?: Tone; title?: Child };

export const Note = component<NoteProps>(
  ({ tone: t, title, ...rest }, { slots }) =>
    h(
      "div",
      { role: "note", ...rest, "data-slot": "note", "data-tone": tone(t) },
      [title ? h("strong", [title]) : null, h("p", slots.default?.())],
    ),
);

export type Crumb = { label: Child; href: string };

/** The trail to the current page; the last crumb is the current one. */
export const Breadcrumbs = component<Attrs & { items: readonly Crumb[] }>(
  ({ items, ...rest }) =>
    h(
      "nav",
      {
        "aria-label": useWords().breadcrumb,
        ...rest,
        "data-slot": "breadcrumbs",
      },
      [
        h(
          "ol",
          items.map((item, i) =>
            h("li", { key: item.href }, [
              h(
                "a",
                {
                  href: item.href,
                  "aria-current": i === items.length - 1 ? "page" : undefined,
                },
                [item.label],
              ),
            ]),
          ),
        ),
      ],
    ),
);

export type Point = {
  title: string;
  text?: Child;
  /** A few muted words after the title. */
  tag?: string;
  icon?: IconNode;
  /** The page the whole point links to. */
  href?: string;
};

export type PointListProps = Attrs & {
  items: readonly Point[];
  /** The most columns a row takes; fewer fit on a narrow page. */
  columns?: 1 | 2 | 3 | 4;
  /** A border round each point, or a rule between the columns. */
  frame?: "none" | "card" | "rule";
  /** Counts the points and puts each number beside its useWords(). */
  numbered?: boolean;
  level?: 2 | 3 | 4;
};

const point = (item: Point, heading: string) =>
  h("li", { key: item.title, "data-slot": "point" }, [
    item.icon ? h(Icon, { icon: item.icon }) : null,
    h(heading, [
      item.href ? h("a", { href: item.href }, item.title) : item.title,
      ...(item.tag
        ? [" ", h("span", { "data-slot": "point-tag" }, item.tag)]
        : []),
    ]),
    item.text ? h("p", [item.text]) : null,
  ]);

/** Short titled points, with no section or heading of their own. */
export const PointList = component<PointListProps>(
  ({ items, columns = 1, frame, numbered, level = 3, ...rest }) =>
    h(
      numbered ? "ol" : "ul",
      {
        ...rest,
        "data-slot": "point-list",
        "data-columns": columns,
        "data-frame": frame === "none" ? undefined : frame,
      },
      items.map((item) => point(item, `h${level}`)),
    ),
  ["numbered"],
);

export type Description = { term: Child; detail: Child };

export const DescriptionList = component<
  Attrs & { items: readonly Description[] }
>(({ items, ...rest }) =>
  h(
    "dl",
    { ...rest, "data-slot": "description-list" },
    items.map((item) =>
      h("div", [h("dt", [item.term]), h("dd", [item.detail])]),
    ),
  ),
);
