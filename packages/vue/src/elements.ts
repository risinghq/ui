// Vue parts for the display elements in the theme's elements.css. Each
// renders the data-slot markup that file styles; native attributes pass
// through to the outer element.

import { h, ref } from "vue";

import { component, stateful, type Attrs, type Child } from "./component.ts";

export type Tone = "neutral" | "accent" | "success" | "warning" | "danger";

const tone = (t?: Tone) => (t === "neutral" ? undefined : t);

/** An element that renders its tag with a data-slot and its default slot. */
const slotted = (tag: string, slot: string) =>
  component<Attrs>((props, { slots }) =>
    h(tag, { ...props, "data-slot": slot }, slots.default?.()),
  );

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

export type StatProps = Attrs & {
  label: Child;
  value: Child;
  delta?: Child;
  /** Colours the delta: up is success, down is danger. */
  trend?: "up" | "down";
};

export const Stat = component<StatProps>(
  ({ label, value, delta, trend, ...rest }) =>
    h("div", { ...rest, "data-slot": "stat" }, [
      h("p", { "data-slot": "stat-label" }, [label]),
      h("p", { "data-slot": "stat-value" }, [value]),
      delta
        ? h("p", { "data-slot": "stat-delta", "data-trend": trend }, [delta])
        : null,
    ]),
);

/** A table that scrolls sideways inside its own box when the page is narrow.
 * A cell with data-align="end" right-aligns, for numbers. */
export const Table = component<Attrs>((props, { slots }) =>
  h("div", { "data-slot": "table-container" }, [
    h("table", { ...props, "data-slot": "table" }, slots.default?.()),
  ]),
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
  ({ label = "Loading", ...rest }) =>
    h("span", {
      role: "status",
      "aria-label": label,
      ...rest,
      "data-slot": "spinner",
    }),
);

export const Kbd = slotted("kbd", "kbd");

export type SnippetProps = Attrs & { code: string };

/** A shell command with a button that copies it. */
export const Snippet = stateful<SnippetProps>("Snippet", (props) => {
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
        copied.value ? "Copied" : "Copy",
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
      { "aria-label": "Breadcrumb", ...rest, "data-slot": "breadcrumbs" },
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
