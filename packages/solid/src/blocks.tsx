// Whole page sections styled by the theme's blocks.css. App blocks fill a
// Main; site blocks are each one section of a marketing page. Every block
// takes data and slots, so a page is a list of blocks with its copy.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/layout.css";
import "@risinghq/ui/theme/blocks.css";
import "@risinghq/ui/theme/elements.css";
import "@risinghq/ui/theme/table.css";
import { Dynamic, type JSX } from "@solidjs/web";
import { For, Show, createMemo, createSignal, omit, children } from "solid-js";

import { Button } from "./button.tsx";
import { Accordion } from "./disclosure.tsx";
import {
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  CardDescription,
  Stat,
  type StatProps,
} from "./elements.tsx";
import { Icon, type IconNode } from "./icon.tsx";
import { PageHeader, SectionHeader } from "./layout.tsx";
import {
  Actions,
  Copy,
  Eyebrow,
  Heading,
  Lead,
  Media,
  Pair,
} from "./section.tsx";
import { useWords } from "./words.tsx";

type Attrs<E> = JSX.HTMLAttributes<E>;

type Titled = {
  title: JSX.Element;
  description?: JSX.Element;
};

export type DashboardProps = Omit<Attrs<HTMLDivElement>, "title"> &
  Titled & {
    actions?: JSX.Element;
    /** The headline figures, in one strip under the header. */
    stats?: StatProps[];
  };

/** A page header, a strip of figures, then the page's own content. */
export function Dashboard(props: DashboardProps) {
  const rest = omit(
    props,
    "class",
    "title",
    "description",
    "actions",
    "stats",
    "children",
  );
  const stats = createMemo(() => props.stats ?? []);
  return (
    <div {...rest} data-slot="dashboard" class={props.class}>
      <PageHeader
        title={props.title}
        description={props.description}
        actions={props.actions}
      />
      <Show when={stats().length}>
        <StatRow stats={stats()} />
      </Show>
      {props.children}
    </div>
  );
}

/** Figures in one bordered strip, as many per row as fit. */
export function StatRow(props: Attrs<HTMLDivElement> & { stats: StatProps[] }) {
  const rest = omit(props, "class", "stats");
  return (
    <div {...rest} data-slot="stat-row" class={props.class}>
      <For each={props.stats}>{(stat) => <Stat {...stat} />}</For>
    </div>
  );
}

export type SettingsPageProps = Omit<Attrs<HTMLDivElement>, "title"> &
  Titled & {
    /** Links to the sections by id, shown beside them on wide screens. */
    nav?: { label: JSX.Element; href: string }[];
  };

/** A page header over a column of SettingsSection cards. */
export function SettingsPage(props: SettingsPageProps) {
  const words = useWords();
  const rest = omit(props, "class", "title", "description", "nav", "children");
  const nav = createMemo(() => props.nav ?? []);
  return (
    <div {...rest} data-slot="settings" class={props.class}>
      <PageHeader title={props.title} description={props.description} />
      <Show when={nav().length}>
        <nav data-slot="settings-nav" aria-label={words.settings}>
          <For each={nav()}>
            {(link) => <a href={link.href}>{link.label}</a>}
          </For>
        </nav>
      </Show>
      <div data-slot="settings-sections">{props.children}</div>
    </div>
  );
}

export type SettingsSectionProps = Omit<
  JSX.FormHTMLAttributes<HTMLFormElement>,
  "title" | "action"
> &
  Titled & {
    /** A line at the start of the footer, such as a limit or a docs link. */
    hint?: JSX.Element;
    /** The footer's end, usually the save button. */
    action?: JSX.Element;
  };

/** One setting as a form card: title, fields, then a hint and its save. */
export function SettingsSection(props: SettingsSectionProps) {
  const rest = omit(
    props,
    "class",
    "title",
    "description",
    "hint",
    "action",
    "children",
  );
  const hint = children(() => props.hint);
  const action = children(() => props.action);
  return (
    <form {...rest} data-slot="card" data-settings-section class={props.class}>
      <CardHeader>
        <CardTitle level={2}>{props.title}</CardTitle>
        <Show when={props.description}>
          {(description) => <CardDescription>{description()}</CardDescription>}
        </Show>
      </CardHeader>
      <CardContent>{props.children}</CardContent>
      <Show when={hint() || action()}>
        <CardFooter>
          <p data-slot="settings-hint">{hint()}</p>
          {action()}
        </CardFooter>
      </Show>
    </form>
  );
}

export type SettingsRowProps = Omit<Attrs<HTMLDivElement>, "title"> & {
  label: JSX.Element;
  description?: JSX.Element;
  /** The id of the control, so the label focuses it. */
  for?: string;
};

/** One setting that applies at once: its label and description, then its control. */
export function SettingsRow(props: SettingsRowProps) {
  const rest = omit(props, "class", "label", "description", "for", "children");
  return (
    <div {...rest} data-slot="settings-row" class={props.class}>
      <div data-slot="settings-row-text">
        <label for={props.for}>{props.label}</label>
        <Show when={props.description}>
          {(description) => <p>{description()}</p>}
        </Show>
      </div>
      <div data-slot="settings-row-control">{props.children}</div>
    </div>
  );
}

export type ListDetailProps<T> = Omit<Attrs<HTMLDivElement>, "children"> & {
  items: T[];
  /** A stable key per item; it names the selection. */
  itemKey: (item: T) => string;
  label: (item: T) => JSX.Element;
  meta?: (item: T) => JSX.Element;
  detail: (item: T) => JSX.Element;
  /** The key selected at first; it follows the prop when the prop changes. */
  selected?: string;
  onSelect?: (key: string | undefined) => void;
  /** Shown in the detail pane while nothing is selected. */
  empty?: JSX.Element;
  /** The back button's label on a narrow pane. */
  backLabel?: string;
};

/** A list beside the item it selects; one pane at a time when narrow. */
export function ListDetail<T>(props: ListDetailProps<T>) {
  const words = useWords();
  const rest = omit(
    props,
    "class",
    "items",
    "itemKey",
    "label",
    "meta",
    "detail",
    "selected",
    "onSelect",
    "empty",
    "backLabel",
  );
  const [selected, setSelected] = createSignal(() => props.selected);
  const current = createMemo(() => {
    const key = selected();
    return key === undefined
      ? undefined
      : props.items.find((item) => props.itemKey(item) === key);
  });
  const select = (key: string | undefined) => {
    setSelected(key);
    props.onSelect?.(key);
  };

  return (
    <div
      {...rest}
      data-slot="list-detail"
      class={props.class}
      data-selected={current() ? "" : undefined}
    >
      <ul data-slot="list-detail-list">
        <For each={props.items}>
          {(item) => (
            <li>
              <button
                type="button"
                aria-current={
                  props.itemKey(item) === selected() ? "true" : undefined
                }
                onClick={() => select(props.itemKey(item))}
              >
                <span data-slot="list-detail-title">{props.label(item)}</span>
                <Show when={props.meta}>
                  {(meta) => (
                    <span data-slot="list-detail-meta">{meta()(item)}</span>
                  )}
                </Show>
              </button>
            </li>
          )}
        </For>
      </ul>
      <div data-slot="list-detail-pane">
        <Show
          when={current()}
          fallback={
            <div data-slot="list-detail-empty">
              {props.empty ?? words.nothingSelected}
            </div>
          }
        >
          {(entry) => (
            <>
              <Button
                data-list-detail-back
                variant="ghost"
                size="sm"
                onClick={() => select(undefined)}
              >
                {props.backLabel ?? words.back}
              </Button>
              {props.detail(entry())}
            </>
          )}
        </Show>
      </div>
    </div>
  );
}

export type HeroProps = Omit<Attrs<HTMLElement>, "title"> & {
  /** A short line above the title: a release, a category. */
  eyebrow?: JSX.Element;
  title: JSX.Element;
  lead?: JSX.Element;
  /** Buttons or links, the primary one first. */
  actions?: JSX.Element;
  /** A screenshot, video or illustration. */
  media?: JSX.Element;
  /** A split hero keeps its copy at the start. */
  align?: "start" | "center";
  /** Where the media sits: under the copy, beside it, or behind it. */
  layout?: "stack" | "split" | "cover";
};

/** The section that opens a landing page. */
export function Hero(props: HeroProps) {
  const rest = omit(
    props,
    "class",
    "eyebrow",
    "title",
    "lead",
    "actions",
    "media",
    "align",
    "layout",
  );
  const media = children(() => props.media);
  const split = () => props.layout === "split" && !!media();
  const copy = () => (
    <Copy align={props.align === "center" && !split() ? "center" : "start"}>
      <Show when={props.eyebrow}>
        {(eyebrow) => <Eyebrow>{eyebrow()}</Eyebrow>}
      </Show>
      <Heading level={1}>{props.title}</Heading>
      <Show when={props.lead}>{(lead) => <Lead>{lead()}</Lead>}</Show>
      <Show when={props.actions}>
        {(actions) => <Actions>{actions()}</Actions>}
      </Show>
    </Copy>
  );
  return (
    <section
      {...rest}
      data-slot="hero"
      class={props.class}
      data-align={props.align === "center" ? "center" : undefined}
      data-layout={
        props.layout && props.layout !== "stack" ? props.layout : undefined
      }
    >
      <div class="ui-page">
        <Show
          when={split()}
          fallback={
            <>
              {copy()}
              <Show when={media()}>
                <Media>{media()}</Media>
              </Show>
            </>
          }
        >
          <Pair>
            {copy()}
            <Media>{media()}</Media>
          </Pair>
        </Show>
      </div>
    </section>
  );
}

export type Feature = {
  icon?: JSX.Element;
  title: JSX.Element;
  text: JSX.Element;
  /** A screenshot or illustration: over the text in the grid, beside it in rows. */
  media?: JSX.Element;
};

export type FeaturesProps = Omit<Attrs<HTMLElement>, "title"> &
  Titled & {
    items: Feature[];
    /** A grid of short items, or one row per item beside its media. */
    layout?: "grid" | "rows";
  };

/** A heading over short features, in a grid or in alternating rows. */
export function Features(props: FeaturesProps) {
  const rest = omit(props, "class", "title", "description", "items", "layout");
  return (
    <section
      {...rest}
      data-slot="features"
      class={props.class}
      data-layout={props.layout === "rows" ? "rows" : undefined}
    >
      <div class="ui-page">
        <SectionHeader title={props.title} description={props.description} />
        <ul data-slot="features-grid">
          <For each={props.items}>
            {(item) => (
              <li data-slot="feature">
                <div data-slot="feature-text">
                  <Show when={item.icon}>
                    <span data-slot="feature-icon" aria-hidden="true">
                      {item.icon}
                    </span>
                  </Show>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
                <Show when={item.media}>
                  <div data-slot="feature-media">{item.media}</div>
                </Show>
              </li>
            )}
          </For>
        </ul>
      </div>
    </section>
  );
}

export type Step = { title: JSX.Element; text: JSX.Element };

export type StepsProps = Omit<Attrs<HTMLElement>, "title"> &
  Titled & {
    items: Step[];
  };

/** A heading over numbered steps, in order across or down the page. */
export function Steps(props: StepsProps) {
  const rest = omit(props, "class", "title", "description", "items");
  return (
    <section {...rest} data-slot="steps" class={props.class}>
      <div class="ui-page">
        <SectionHeader title={props.title} description={props.description} />
        <ol data-slot="steps-list">
          <For each={props.items}>
            {(item) => (
              <li data-slot="step">
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </li>
            )}
          </For>
        </ol>
      </div>
    </section>
  );
}

export type Testimonial = {
  quote: JSX.Element;
  name: JSX.Element;
  /** The person's role and company. */
  role?: JSX.Element;
  avatar?: JSX.Element;
};

export type TestimonialsProps = Omit<Attrs<HTMLElement>, "title"> &
  Partial<Titled> & {
    items: Testimonial[];
  };

/** Quotes from customers in a wall of cards. */
export function Testimonials(props: TestimonialsProps) {
  const rest = omit(props, "class", "title", "description", "items");
  return (
    <section {...rest} data-slot="testimonials" class={props.class}>
      <div class="ui-page">
        <Show when={props.title}>
          {(title) => (
            <SectionHeader title={title()} description={props.description} />
          )}
        </Show>
        <ul data-slot="testimonials-list">
          <For each={props.items}>
            {(item) => (
              <li>
                <figure data-slot="testimonial">
                  <blockquote>{item.quote}</blockquote>
                  <figcaption>
                    <Show when={item.avatar}>{item.avatar}</Show>
                    <span>
                      <strong>{item.name}</strong>
                      <Show when={item.role}>
                        <span>{item.role}</span>
                      </Show>
                    </span>
                  </figcaption>
                </figure>
              </li>
            )}
          </For>
        </ul>
      </div>
    </section>
  );
}

export type CallToActionProps = Omit<Attrs<HTMLElement>, "title"> & {
  title: JSX.Element;
  lead?: JSX.Element;
  /** Buttons or links, the primary one first. */
  actions: JSX.Element;
};

/** The closing band of a landing page: one line and its actions. */
export function CallToAction(props: CallToActionProps) {
  const rest = omit(props, "class", "title", "lead", "actions");
  return (
    <section {...rest} data-slot="cta" class={props.class}>
      <div class="ui-page">
        <div data-slot="cta-panel">
          <Heading>{props.title}</Heading>
          <Show when={props.lead}>{(lead) => <Lead>{lead()}</Lead>}</Show>
          <Actions>{props.actions}</Actions>
        </div>
      </div>
    </section>
  );
}

/** A customer's name beside its mark. */
export type Logo = { name: string; icon?: IconNode };

export type LogoRowProps = Attrs<HTMLElement> & {
  /** A line over the logos, such as "Used by". */
  label?: JSX.Element;
  /** Logos drawn as a mark and a name, before any children. */
  logos?: readonly Logo[];
};

/** Customer or partner logos, muted, in one wrapping row. Its children are `<li>`s of your own. */
export function LogoRow(props: LogoRowProps) {
  const rest = omit(props, "class", "label", "logos", "children");
  return (
    <section {...rest} data-slot="logo-row" class={props.class}>
      <div class="ui-page">
        <Show when={props.label}>
          {(label) => <p data-slot="logo-row-label">{label()}</p>}
        </Show>
        <ul data-slot="logo-row-items">
          <For each={props.logos}>
            {(logo) => (
              <li data-slot="logo">
                <Show when={logo.icon}>{(icon) => <Icon icon={icon()} />}</Show>
                {logo.name}
              </li>
            )}
          </For>
          {props.children}
        </ul>
      </div>
    </section>
  );
}

export type Plan = {
  name: JSX.Element;
  /** The figure, such as "$20" or "Free". */
  price: JSX.Element;
  /** Follows the price, such as "per month". */
  period?: JSX.Element;
  description?: JSX.Element;
  features: JSX.Element[];
  /** The plan's calls to action, usually one Button or link, or two. */
  action: JSX.Element;
  /** Outlines the plan. */
  featured?: boolean;
  /** A label above the plan name, featured or not. */
  badge?: JSX.Element;
};

export type PricingProps = Omit<Attrs<HTMLElement>, "title"> &
  Partial<Titled> & {
    plans: Plan[];
    /** cards (default) boxes each plan; columns splits them by rules. */
    layout?: "cards" | "columns";
  };

/** Plans side by side, each with its price, features and call to action.
 * Without a title the plan names are h2, under the page's own h1. */
export function Pricing(props: PricingProps) {
  const rest = omit(props, "class", "title", "description", "plans", "layout");
  const title = children(() => props.title);
  const level = () => (title() ? "h3" : "h2");
  return (
    <section
      {...rest}
      data-slot="pricing"
      data-layout={props.layout === "columns" ? "columns" : undefined}
      class={props.class}
    >
      <div class="ui-page">
        <Show when={title()}>
          <SectionHeader title={title()} description={props.description} />
        </Show>
        <ul data-slot="pricing-plans">
          <For each={props.plans}>
            {(plan) => (
              <li
                data-slot="plan"
                data-featured={plan.featured ? "" : undefined}
              >
                <Dynamic component={level()} data-slot="plan-name">
                  {plan.name}
                  <Show when={plan.badge}>
                    <span data-slot="badge" data-tone="accent">
                      {plan.badge}
                    </span>
                  </Show>
                </Dynamic>
                <p data-slot="plan-price">
                  <strong>{plan.price}</strong>
                  {plan.period}
                </p>
                <Show when={plan.description}>
                  <p>{plan.description}</p>
                </Show>
                <ul data-slot="plan-features">
                  <For each={plan.features}>
                    {(feature) => <li>{feature}</li>}
                  </For>
                </ul>
                <div data-slot="plan-actions">{plan.action}</div>
              </li>
            )}
          </For>
        </ul>
      </div>
    </section>
  );
}

export type Question = { question: JSX.Element; answer: JSX.Element };

export type FAQProps = Omit<Attrs<HTMLElement>, "title"> &
  Titled & {
    items: Question[];
  };

/** A heading beside an accordion of questions; stacked when narrow. */
export function FAQ(props: FAQProps) {
  const rest = omit(props, "class", "title", "description", "items");
  const items = createMemo(() =>
    props.items.map((item, i) => ({
      value: `q${i}`,
      title: item.question,
      content: item.answer,
    })),
  );
  return (
    <section {...rest} data-slot="faq" class={props.class}>
      <div class="ui-page">
        <SectionHeader title={props.title} description={props.description} />
        <Accordion items={items()} />
      </div>
    </section>
  );
}
