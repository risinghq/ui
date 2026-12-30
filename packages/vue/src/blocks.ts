// Whole page sections styled by the theme's blocks.css. App blocks fill a
// Main; site blocks are each one section of a marketing page. Every block
// takes data and slots, so a page is a list of blocks with its copy.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/layout.css";
import "@risinghq/ui/theme/blocks.css";
import "@risinghq/ui/theme/elements.css";
import "@risinghq/ui/theme/table.css";
import {
  Comment,
  defineComponent,
  Fragment,
  h,
  ref,
  watch,
  type FormHTMLAttributes,
  type PropType,
  type VNode,
} from "vue";

import { Button } from "./button.ts";
import { component, type Attrs, type Child } from "./component.ts";
import { Accordion } from "./disclosure.ts";
import {
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Stat,
  type StatProps,
} from "./elements.ts";
import { Icon, type IconNode } from "./icon.ts";
import { PageHeader, SectionHeader } from "./layout.ts";
import {
  Actions,
  Copy,
  Eyebrow,
  Heading,
  Lead,
  Media,
  Pair,
} from "./section.ts";
import { useWords } from "./words.ts";

type Titled = {
  title: Child;
  description?: Child;
};

type Block = Omit<Attrs, "title"> & Titled;

type UntitledBlock = Omit<Attrs, "title"> & Partial<Titled>;

export type DashboardProps = Block & {
  actions?: Child;
  /** The headline figures, in one strip under the header. */
  stats?: StatProps[];
};

/** Figures in one bordered strip, as many per row as fit. */
export const StatRow = component<Attrs & { stats: StatProps[] }>(
  ({ stats, ...rest }) =>
    h(
      "div",
      { ...rest, "data-slot": "stat-row" },
      stats.map((stat, i) => h(Stat, { key: i, ...stat })),
    ),
);

/** A page header, a strip of figures, then the page's own content. */
export const Dashboard = component<DashboardProps>(
  ({ title, description, actions, stats, ...rest }, { slots }) =>
    h("div", { ...rest, "data-slot": "dashboard" }, [
      h(PageHeader, { title, description, actions }),
      stats?.length ? h(StatRow, { stats }) : null,
      slots.default?.(),
    ]),
);

export type SettingsPageProps = Block & {
  /** Links to the sections by id, shown beside them on wide screens. */
  nav?: { label: Child; href: string }[];
};

/** A page header over a column of SettingsSection cards. */
export const SettingsPage = component<SettingsPageProps>(
  ({ title, description, nav, ...rest }, { slots }) =>
    h("div", { ...rest, "data-slot": "settings" }, [
      h(PageHeader, { title, description }),
      nav?.length
        ? h(
            "nav",
            { "data-slot": "settings-nav", "aria-label": useWords().settings },
            nav.map((link) =>
              h("a", { key: link.href, href: link.href }, [link.label]),
            ),
          )
        : null,
      h("div", { "data-slot": "settings-sections" }, slots.default?.()),
    ]),
);

export type SettingsSectionProps = Omit<
  FormHTMLAttributes,
  "title" | "action"
> &
  Titled & {
    /** A line at the start of the footer, such as a limit or a docs link. */
    hint?: Child;
    /** The footer's end, usually the save button. */
    action?: Child;
  };

/** One setting as a form card: title, fields, then a hint and its save. */
export const SettingsSection = component<SettingsSectionProps>(
  ({ title, description, hint, action, ...rest }, { slots }) =>
    h("form", { ...rest, "data-slot": "card", "data-settings-section": "" }, [
      h(CardHeader, () => [
        h(CardTitle, { level: 2 }, () => [title]),
        description ? h(CardDescription, () => [description]) : null,
      ]),
      h(CardContent, () => slots.default?.()),
      hint || action
        ? h(CardFooter, () => [
            h("p", { "data-slot": "settings-hint" }, [hint]),
            action,
          ])
        : null,
    ]),
);

export type SettingsRowProps = Omit<Attrs, "title"> & {
  label: Child;
  description?: Child;
  /** The id of the control, so the label focuses it. */
  for?: string;
};

/** One setting that applies at once: its label and description, then its control. */
export const SettingsRow = component<SettingsRowProps>(
  ({ label, description, for: control, ...rest }, { slots }) =>
    h("div", { ...rest, "data-slot": "settings-row" }, [
      h("div", { "data-slot": "settings-row-text" }, [
        h("label", { for: control }, [label]),
        description ? h("p", [description]) : null,
      ]),
      h("div", { "data-slot": "settings-row-control" }, slots.default?.()),
    ]),
);

/** `label`, `meta` and `detail` are each a prop or the slot of that name,
 * which gets the item: `<template #detail="item">`. */
export type ListDetailProps<T> = Attrs & {
  items: T[];
  /** A stable key per item; it names the selection. */
  itemKey: (item: T) => string;
  label?: (item: T) => Child;
  meta?: (item: T) => Child;
  detail?: (item: T) => Child;
  /** The key selected at first; it follows the prop when the prop changes. */
  selected?: string;
  onSelect?: (key: string | undefined) => void;
  /** Shown in the detail pane while nothing is selected. */
  empty?: Child;
  /** The back button's label on a narrow pane. */
  backLabel?: string;
};

type Item = unknown;
type Draw = (item: Item) => Child;

// Declared props, unlike the other components: the item type flows from
// `items` to the callback props, which attributes cannot carry.
const ListDetailBase = defineComponent({
  name: "ListDetail",
  inheritAttrs: false,
  props: {
    items: { type: Array as PropType<Item[]>, required: true },
    itemKey: {
      type: Function as PropType<(item: Item) => string>,
      required: true,
    },
    label: Function as PropType<Draw>,
    meta: Function as PropType<Draw>,
    detail: Function as PropType<Draw>,
    selected: String,
    onSelect: Function as PropType<(key: string | undefined) => void>,
    empty: null as unknown as PropType<Child>,
    backLabel: String,
  },
  setup(props, { attrs, slots }) {
    const words = useWords();
    const selected = ref(props.selected);
    watch(
      () => props.selected,
      (key) => {
        selected.value = key;
      },
    );

    const select = (key: string | undefined) => {
      selected.value = key;
      props.onSelect?.(key);
    };

    const row = (item: Item, meta?: Draw) => {
      const id = props.itemKey(item);
      const label = props.label ?? slots.label;
      return h("li", { key: id }, [
        h(
          "button",
          {
            type: "button",
            "aria-current": id === selected.value ? "true" : undefined,
            onClick: () => select(id),
          },
          [
            h("span", { "data-slot": "list-detail-title" }, [label?.(item)]),
            meta
              ? h("span", { "data-slot": "list-detail-meta" }, [meta(item)])
              : null,
          ],
        ),
      ]);
    };

    const pane = (current: Item) => {
      if (current === undefined)
        return h("div", { "data-slot": "list-detail-empty" }, [
          props.empty ?? slots.empty?.() ?? words.nothingSelected,
        ]);

      const detail = props.detail ?? slots.detail;
      return [
        h(
          Button,
          {
            "data-list-detail-back": "",
            variant: "ghost",
            size: "sm",
            onClick: () => select(undefined),
          },
          () => props.backLabel ?? words.back,
        ),
        detail?.(current),
      ];
    };

    return () => {
      const key = selected.value;
      const current =
        key === undefined
          ? undefined
          : props.items.find((item) => props.itemKey(item) === key);

      return h(
        "div",
        {
          ...attrs,
          "data-slot": "list-detail",
          "data-selected": current === undefined ? undefined : "",
        },
        [
          h(
            "ul",
            { "data-slot": "list-detail-list" },
            props.items.map((item) => row(item, props.meta ?? slots.meta)),
          ),
          h("div", { "data-slot": "list-detail-pane" }, [pane(current)]),
        ],
      );
    };
  },
});

/** A list beside the item it selects; one pane at a time when narrow. */
export const ListDetail = ListDetailBase as unknown as new <T>() => {
  $props: ListDetailProps<T>;
  $slots: {
    label?: (item: T) => unknown;
    meta?: (item: T) => unknown;
    detail?: (item: T) => unknown;
    empty?: () => unknown;
  };
};

export type HeroProps = Omit<Attrs, "title"> & {
  /** A short line above the title: a release, a category. */
  eyebrow?: Child;
  title: Child;
  lead?: Child;
  /** Buttons or links, the primary one first. */
  actions?: Child;
  /** A screenshot, video or illustration. */
  media?: Child;
  /** A split hero keeps its copy at the start. */
  align?: "start" | "center";
  /** Where the media sits: under the copy, beside it, or behind it. */
  layout?: "stack" | "split" | "cover";
};

const heroCopy = (
  { eyebrow, title, lead, actions }: HeroProps,
  align: "start" | "center",
) =>
  h(Copy, { align }, () => [
    eyebrow ? h(Eyebrow, () => [eyebrow]) : null,
    h(Heading, { level: 1 }, () => [title]),
    lead ? h(Lead, () => [lead]) : null,
    actions ? h(Actions, () => [actions]) : null,
  ]);

/** The section that opens a landing page. */
export const Hero = component<HeroProps>(
  ({ eyebrow, title, lead, actions, media, align, layout, ...rest }) => {
    const split = layout === "split" && !!media;
    const parts = [
      heroCopy(
        { eyebrow, title, lead, actions },
        align === "center" && !split ? "center" : "start",
      ),
      media ? h(Media, () => [media]) : null,
    ];

    return h(
      "section",
      {
        ...rest,
        "data-slot": "hero",
        "data-align": align === "center" ? "center" : undefined,
        "data-layout": layout === "stack" ? undefined : layout,
      },
      [h("div", { class: "ui-page" }, split ? [h(Pair, () => parts)] : parts)],
    );
  },
);

export type Feature = {
  icon?: Child;
  title: Child;
  text: Child;
  /** A screenshot or illustration: over the text in the grid, beside it in rows. */
  media?: Child;
};

export type FeaturesProps = Block & {
  items: Feature[];
  /** A grid of short items, or one row per item beside its media. */
  layout?: "grid" | "rows";
};

const feature = ({ icon, title, text, media }: Feature, key: number) =>
  h("li", { key, "data-slot": "feature" }, [
    h("div", { "data-slot": "feature-text" }, [
      icon
        ? h("span", { "data-slot": "feature-icon", "aria-hidden": "true" }, [
            icon,
          ])
        : null,
      h("h3", [title]),
      h("p", [text]),
    ]),
    media ? h("div", { "data-slot": "feature-media" }, [media]) : null,
  ]);

/** A heading over short features, in a grid or in alternating rows. */
export const Features = component<FeaturesProps>(
  ({ title, description, items, layout, ...rest }) =>
    h(
      "section",
      {
        ...rest,
        "data-slot": "features",
        "data-layout": layout === "rows" ? "rows" : undefined,
      },
      [
        h("div", { class: "ui-page" }, [
          h(SectionHeader, { title, description }),
          h("ul", { "data-slot": "features-grid" }, items.map(feature)),
        ]),
      ],
    ),
);

export type Step = { title: Child; text: Child };

export type StepsProps = Block & { items: Step[] };

/** A heading over numbered steps, in order across or down the page. */
export const Steps = component<StepsProps>(
  ({ title, description, items, ...rest }) =>
    h("section", { ...rest, "data-slot": "steps" }, [
      h("div", { class: "ui-page" }, [
        h(SectionHeader, { title, description }),
        h(
          "ol",
          { "data-slot": "steps-list" },
          items.map((item, i) =>
            h("li", { key: i, "data-slot": "step" }, [
              h("h3", [item.title]),
              h("p", [item.text]),
            ]),
          ),
        ),
      ]),
    ]),
);

export type Testimonial = {
  quote: Child;
  name: Child;
  /** The person's role and company. */
  role?: Child;
  avatar?: Child;
};

export type TestimonialsProps = UntitledBlock & { items: Testimonial[] };

const testimonial = ({ quote, name, role, avatar }: Testimonial, key: number) =>
  h("li", { key }, [
    h("figure", { "data-slot": "testimonial" }, [
      h("blockquote", [quote]),
      h("figcaption", [
        avatar,
        h("span", [h("strong", [name]), role ? h("span", [role]) : null]),
      ]),
    ]),
  ]);

/** Quotes from customers in a wall of cards. */
export const Testimonials = component<TestimonialsProps>(
  ({ title, description, items, ...rest }) =>
    h("section", { ...rest, "data-slot": "testimonials" }, [
      h("div", { class: "ui-page" }, [
        title ? h(SectionHeader, { title, description }) : null,
        h("ul", { "data-slot": "testimonials-list" }, items.map(testimonial)),
      ]),
    ]),
);

export type CallToActionProps = Omit<Attrs, "title"> & {
  title: Child;
  lead?: Child;
  /** Buttons or links, the primary one first. */
  actions: Child;
};

/** The closing band of a landing page: one line and its actions. */
export const CallToAction = component<CallToActionProps>(
  ({ title, lead, actions, ...rest }) =>
    h("section", { ...rest, "data-slot": "cta" }, [
      h("div", { class: "ui-page" }, [
        h("div", { "data-slot": "cta-panel" }, [
          h(Heading, () => [title]),
          lead ? h(Lead, () => [lead]) : null,
          h(Actions, () => [actions]),
        ]),
      ]),
    ]),
);

/** The slot's nodes with fragments opened and comments dropped. */
function flat(nodes: VNode[] = []): VNode[] {
  return nodes.flatMap((node) =>
    node.type === Fragment && Array.isArray(node.children)
      ? flat(node.children as VNode[])
      : node.type === Comment
        ? []
        : [node],
  );
}

/** A customer's name beside its mark. */
export type Logo = { name: string; icon?: IconNode };

export type LogoRowProps = Attrs & {
  /** A line over the logos, such as "Used by". */
  label?: Child;
  /** Logos drawn as a mark and a name, before the default slot. */
  logos?: readonly Logo[];
};

/** Customer or partner logos, muted, in one wrapping row. Each node in the
 * default slot is a logo. */
export const LogoRow = component<LogoRowProps>(
  ({ label, logos = [], ...rest }, { slots }) =>
    h("section", { ...rest, "data-slot": "logo-row" }, [
      h("div", { class: "ui-page" }, [
        label ? h("p", { "data-slot": "logo-row-label" }, [label]) : null,
        h("ul", { "data-slot": "logo-row-items" }, [
          ...logos.map((logo) =>
            h("li", { "data-slot": "logo" }, [
              logo.icon ? h(Icon, { icon: logo.icon }) : null,
              logo.name,
            ]),
          ),
          ...flat(slots.default?.()).map((logo) => h("li", [logo])),
        ]),
      ]),
    ]),
);

export type Plan = {
  name: Child;
  /** The figure, such as "$20" or "Free". */
  price: Child;
  /** Follows the price, such as "per month". */
  period?: Child;
  description?: Child;
  features: Child[];
  /** The plan's calls to action, usually one Button or link, or two. */
  action: Child;
  /** Outlines the plan. */
  featured?: boolean;
  /** A label above the plan name, featured or not. */
  badge?: Child;
};

export type PricingProps = UntitledBlock & {
  plans: Plan[];
  /** cards (default) boxes each plan; columns splits them by rules. */
  layout?: "cards" | "columns";
};

const planItem = (plan: Plan, key: number, heading: "h2" | "h3") =>
  h(
    "li",
    {
      key,
      "data-slot": "plan",
      "data-featured": plan.featured ? "" : undefined,
    },
    [
      h(heading, { "data-slot": "plan-name" }, [
        plan.name,
        plan.badge
          ? h("span", { "data-slot": "badge", "data-tone": "accent" }, [
              plan.badge,
            ])
          : null,
      ]),
      h("p", { "data-slot": "plan-price" }, [
        h("strong", [plan.price]),
        plan.period,
      ]),
      plan.description ? h("p", [plan.description]) : null,
      h(
        "ul",
        { "data-slot": "plan-features" },
        plan.features.map((item, i) => h("li", { key: i }, [item])),
      ),
      h("div", { "data-slot": "plan-actions" }, [plan.action]),
    ],
  );

/** Plans side by side, each with its price, features and call to action.
 * Without a title the plan names are h2, under the page's own h1. */
export const Pricing = component<PricingProps>(
  ({ title, description, plans, layout, ...rest }) =>
    h(
      "section",
      {
        ...rest,
        "data-slot": "pricing",
        "data-layout": layout === "columns" ? "columns" : undefined,
      },
      [
        h("div", { class: "ui-page" }, [
          title ? h(SectionHeader, { title, description }) : null,
          h(
            "ul",
            { "data-slot": "pricing-plans" },
            plans.map((plan, i) => planItem(plan, i, title ? "h3" : "h2")),
          ),
        ]),
      ],
    ),
);

export type Question = { question: Child; answer: Child };

export type FAQProps = Block & { items: Question[] };

/** A heading beside an accordion of questions; stacked when narrow. */
export const FAQ = component<FAQProps>(
  ({ title, description, items, ...rest }) =>
    h("section", { ...rest, "data-slot": "faq" }, [
      h("div", { class: "ui-page" }, [
        h(SectionHeader, { title, description }),
        h(Accordion, {
          items: items.map((item, i) => ({
            value: `q${i}`,
            title: item.question,
            content: item.answer,
          })),
        }),
      ]),
    ]),
);
