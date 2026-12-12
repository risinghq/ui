// Whole page sections styled by the theme's blocks.css. App blocks fill a
// Main; site blocks are each one section of a marketing page. Every block
// takes data and slots, so a page is a list of blocks with its copy.

import {
  Comment,
  defineComponent,
  Fragment,
  h,
  ref,
  watch,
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
import { PageHeader, SectionHeader } from "./layout.ts";

type Heading = {
  title: Child;
  description?: Child;
};

type Block = Omit<Attrs, "title"> & Heading;

export type DashboardProps = Block & {
  actions?: Child;
  /** The headline figures, in one strip under the header. */
  stats?: StatProps[];
};

/** Figures in one bordered strip, as many per row as fit. */
export const StatRow = component<Attrs & { stats: StatProps[] }>(
  ({ class: extra, stats, ...rest }) =>
    h(
      "div",
      { ...rest, class: ["stat-row", extra] },
      stats.map((stat, i) => h(Stat, { key: i, ...stat })),
    ),
);

/** A page header, a strip of figures, then the page's own content. */
export const Dashboard = component<DashboardProps>(
  ({ class: extra, title, description, actions, stats, ...rest }, { slots }) =>
    h("div", { ...rest, class: ["dashboard", extra] }, [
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
  ({ class: extra, title, description, nav, ...rest }, { slots }) =>
    h("div", { ...rest, class: ["settings", extra] }, [
      h(PageHeader, { title, description }),
      nav?.length
        ? h(
            "nav",
            { class: "settings-nav", "aria-label": "Settings" },
            nav.map((link) =>
              h("a", { key: link.href, href: link.href }, [link.label]),
            ),
          )
        : null,
      h("div", { class: "settings-sections" }, slots.default?.()),
    ]),
);

export type SettingsSectionProps = Omit<Block, "action"> & {
  /** A line at the start of the footer, such as a limit or a docs link. */
  hint?: Child;
  /** The footer's end, usually the save button. */
  action?: Child;
};

/** One setting as a form card: title, fields, then a hint and its save. */
export const SettingsSection = component<SettingsSectionProps>(
  ({ class: extra, title, description, hint, action, ...rest }, { slots }) =>
    h(
      "form",
      { ...rest, "data-slot": "card", class: ["settings-section", extra] },
      [
        h(CardHeader, () => [
          h(CardTitle, { level: 2 }, () => [title]),
          description ? h(CardDescription, () => [description]) : null,
        ]),
        h(CardContent, () => slots.default?.()),
        hint || action
          ? h(CardFooter, () => [
              h("p", { class: "settings-hint" }, [hint]),
              action,
            ])
          : null,
      ],
    ),
);

export type ListDetailProps<T> = Attrs & {
  items: T[];
  /** A stable key per item; it names the selection. */
  itemKey: (item: T) => string;
  label: (item: T) => Child;
  meta?: (item: T) => Child;
  detail: (item: T) => Child;
  /** The key selected at first; it follows the prop when the prop changes. */
  selected?: string;
  onSelect?: (key: string | undefined) => void;
  /** Shown in the detail pane while nothing is selected. */
  empty?: Child;
  /** The back button's label on a narrow pane. */
  backLabel?: string;
};

type Item = unknown;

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
    label: {
      type: Function as PropType<(item: Item) => Child>,
      required: true,
    },
    meta: Function as PropType<(item: Item) => Child>,
    detail: {
      type: Function as PropType<(item: Item) => Child>,
      required: true,
    },
    selected: String,
    onSelect: Function as PropType<(key: string | undefined) => void>,
    empty: {
      type: null as unknown as PropType<Child>,
      default: "Nothing selected",
    },
    backLabel: { type: String, default: "Back" },
  },
  setup(props, { attrs }) {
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
    return () => {
      const { items, itemKey, label, meta, detail } = props;
      const key = selected.value;
      const current =
        key === undefined
          ? undefined
          : items.find((item) => itemKey(item) === key);
      return h(
        "div",
        {
          ...attrs,
          class: ["list-detail", attrs.class],
          "data-selected": current === undefined ? undefined : "",
        },
        [
          h(
            "ul",
            { class: "list-detail-list" },
            items.map((item) => {
              const id = itemKey(item);
              return h("li", { key: id }, [
                h(
                  "button",
                  {
                    type: "button",
                    "aria-current": id === key ? "true" : undefined,
                    onClick: () => select(id),
                  },
                  [
                    h("span", { class: "list-detail-title" }, [label(item)]),
                    meta
                      ? h("span", { class: "list-detail-meta" }, [meta(item)])
                      : null,
                  ],
                ),
              ]);
            }),
          ),
          h(
            "div",
            { class: "list-detail-pane" },
            current === undefined
              ? [h("div", { class: "list-detail-empty" }, [props.empty])]
              : [
                  h(
                    Button,
                    {
                      class: "list-detail-back",
                      variant: "ghost",
                      size: "sm",
                      onClick: () => select(undefined),
                    },
                    () => props.backLabel,
                  ),
                  detail(current),
                ],
          ),
        ],
      );
    };
  },
});

/** A list beside the item it selects; one pane at a time when narrow. */
export const ListDetail = ListDetailBase as unknown as new <T>() => {
  $props: ListDetailProps<T>;
};

export type HeroProps = Omit<Attrs, "title"> & {
  /** A short line above the title: a release, a category. */
  eyebrow?: Child;
  title: Child;
  lead?: Child;
  /** Buttons or links, the primary one first. */
  actions?: Child;
  /** A screenshot or video under the copy. */
  media?: Child;
  align?: "start" | "center";
};

/** The section that opens a landing page. */
export const Hero = component<HeroProps>(
  ({ class: extra, eyebrow, title, lead, actions, media, align, ...rest }) =>
    h(
      "section",
      {
        ...rest,
        class: ["hero", extra],
        "data-align": align === "center" ? "center" : undefined,
      },
      [
        h("div", { class: "page" }, [
          eyebrow ? h("p", { class: "hero-eyebrow" }, [eyebrow]) : null,
          h("h1", [title]),
          lead ? h("p", { class: "lead" }, [lead]) : null,
          actions ? h("div", { class: "cluster" }, [actions]) : null,
          media ? h("div", { class: "hero-media" }, [media]) : null,
        ]),
      ],
    ),
);

export type Feature = {
  icon?: Child;
  title: Child;
  text: Child;
};

export type FeaturesProps = Block & { items: Feature[] };

/** A heading over a grid of short features, each with an optional icon. */
export const Features = component<FeaturesProps>(
  ({ class: extra, title, description, items, ...rest }) =>
    h("section", { ...rest, class: ["features", extra] }, [
      h("div", { class: "page" }, [
        h(SectionHeader, { title, description }),
        h(
          "ul",
          { class: "features-grid" },
          items.map((item, i) =>
            h("li", { key: i, class: "feature" }, [
              item.icon
                ? h("span", { class: "feature-icon", "aria-hidden": "true" }, [
                    item.icon,
                  ])
                : null,
              h("h3", [item.title]),
              h("p", [item.text]),
            ]),
          ),
        ),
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

export type LogoRowProps = Attrs & {
  /** A line over the logos, such as "Used by". */
  label?: Child;
};

/** Customer or partner logos, muted, in one wrapping row. Each node in the
 * default slot is a logo. */
export const LogoRow = component<LogoRowProps>(
  ({ class: extra, label, ...rest }, { slots }) =>
    h("section", { ...rest, class: ["logo-row", extra] }, [
      h("div", { class: "page" }, [
        label ? h("p", { class: "logo-row-label" }, [label]) : null,
        h(
          "ul",
          { class: "logo-row-items" },
          flat(slots.default?.()).map((logo) => h("li", [logo])),
        ),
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
  /** The plan's call to action, usually a Button or link. */
  action: Child;
  /** Outlines the plan and adds a badge. */
  featured?: boolean;
  badge?: Child;
};

export type PricingProps = Block & { plans: Plan[] };

/** Plans side by side, each with its price, features and call to action. */
export const Pricing = component<PricingProps>(
  ({ class: extra, title, description, plans, ...rest }) =>
    h("section", { ...rest, class: ["pricing", extra] }, [
      h("div", { class: "page" }, [
        h(SectionHeader, { title, description }),
        h(
          "ul",
          { class: "pricing-plans" },
          plans.map((plan, i) =>
            h(
              "li",
              {
                key: i,
                class: "plan",
                "data-featured": plan.featured ? "" : undefined,
              },
              [
                h("h3", [
                  plan.name,
                  plan.featured && plan.badge
                    ? h(
                        "span",
                        { "data-slot": "badge", "data-tone": "accent" },
                        [plan.badge],
                      )
                    : null,
                ]),
                h("p", { class: "plan-price" }, [
                  h("strong", [plan.price]),
                  plan.period,
                ]),
                plan.description ? h("p", [plan.description]) : null,
                h(
                  "ul",
                  { class: "plan-features" },
                  plan.features.map((feature, f) =>
                    h("li", { key: f }, [feature]),
                  ),
                ),
                plan.action,
              ],
            ),
          ),
        ),
      ]),
    ]),
);

export type Question = { question: Child; answer: Child };

export type FAQProps = Block & { items: Question[] };

/** A heading beside an accordion of questions; stacked when narrow. */
export const FAQ = component<FAQProps>(
  ({ class: extra, title, description, items, ...rest }) =>
    h("section", { ...rest, class: ["faq", extra] }, [
      h("div", { class: "page" }, [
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
