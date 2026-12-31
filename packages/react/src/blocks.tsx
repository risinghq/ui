// Whole page sections styled by the theme's blocks.css. App blocks fill a
// Main; site blocks are each one section of a marketing page. Every block
// takes data and slots, so a page is a list of blocks with its copy.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/layout.css";
import "@risinghq/ui/theme/blocks.css";
import "@risinghq/ui/theme/elements.css";
import "@risinghq/ui/theme/table.css";
import { useReducer, type ComponentProps, type ReactNode } from "react";

import { Button } from "./button.tsx";
import { Accordion } from "./disclosure.tsx";
import {
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Stat,
  type StatProps,
} from "./elements.tsx";
import { Icon, type IconNode } from "./icon.tsx";
import { PageHeader, SectionHeader } from "./layout.tsx";
import { replace } from "./own.ts";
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

type Titled = {
  title: ReactNode;
  description?: ReactNode;
};

export type DashboardProps = Omit<ComponentProps<"div">, "title"> &
  Titled & {
    actions?: ReactNode;
    /** The headline figures, in one strip under the header. */
    stats?: StatProps[];
  };

/** A page header, a strip of figures, then the page's own content. */
export function Dashboard({
  className,
  title,
  description,
  actions,
  stats,
  children,
  ...rest
}: DashboardProps) {
  return (
    <div {...rest} data-slot="dashboard" className={className}>
      <PageHeader title={title} description={description} actions={actions} />
      {stats?.length ? <StatRow stats={stats} /> : null}
      {children}
    </div>
  );
}

/** Figures in one bordered strip, as many per row as fit. */
export function StatRow({
  className,
  stats,
  ...rest
}: ComponentProps<"div"> & { stats: StatProps[] }) {
  return (
    <div {...rest} data-slot="stat-row" className={className}>
      {stats.map((stat, i) => (
        <Stat key={i} {...stat} />
      ))}
    </div>
  );
}

export type SettingsPageProps = Omit<ComponentProps<"div">, "title"> &
  Titled & {
    /** Links to the sections by id, shown beside them on wide screens. */
    nav?: { label: ReactNode; href: string }[];
  };

/** A page header over a column of SettingsSection cards. */
export function SettingsPage({
  className,
  title,
  description,
  nav,
  children,
  ...rest
}: SettingsPageProps) {
  const words = useWords();
  return (
    <div {...rest} data-slot="settings" className={className}>
      <PageHeader title={title} description={description} />
      {nav?.length ? (
        <nav data-slot="settings-nav" aria-label={words.settings}>
          {nav.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>
      ) : null}
      <div data-slot="settings-sections">{children}</div>
    </div>
  );
}

export type SettingsSectionProps = Omit<
  ComponentProps<"form">,
  "title" | "action"
> &
  Titled & {
    /** A line at the start of the footer, such as a limit or a docs link. */
    hint?: ReactNode;
    /** The footer's end, usually the save button. */
    action?: ReactNode;
  };

/** One setting as a form card: title, fields, then a hint and its save. */
export function SettingsSection({
  className,
  title,
  description,
  hint,
  action,
  children,
  ...rest
}: SettingsSectionProps) {
  return (
    <form
      {...rest}
      data-slot="card"
      data-settings-section=""
      className={className}
    >
      <CardHeader>
        <CardTitle level={2}>{title}</CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
      </CardHeader>
      <CardContent>{children}</CardContent>
      {hint || action ? (
        <CardFooter>
          <p data-slot="settings-hint">{hint}</p>
          {action}
        </CardFooter>
      ) : null}
    </form>
  );
}

export type SettingsRowProps = Omit<ComponentProps<"div">, "title"> & {
  label: ReactNode;
  description?: ReactNode;
  /** The id of the control, so the label focuses it. */
  htmlFor?: string;
};

/** One setting that applies at once: its label and description, then its control. */
export function SettingsRow({
  className,
  label,
  description,
  htmlFor,
  children,
  ...rest
}: SettingsRowProps) {
  return (
    <div {...rest} data-slot="settings-row" className={className}>
      <div data-slot="settings-row-text">
        <label htmlFor={htmlFor}>{label}</label>
        {description ? <p>{description}</p> : null}
      </div>
      <div data-slot="settings-row-control">{children}</div>
    </div>
  );
}

export type ListDetailProps<T> = Omit<ComponentProps<"div">, "children"> & {
  items: T[];
  /** A stable key per item; it names the selection. */
  itemKey: (item: T) => string;
  label: (item: T) => ReactNode;
  meta?: (item: T) => ReactNode;
  detail: (item: T) => ReactNode;
  /** The key selected at first; it follows the prop when the prop changes. */
  selected?: string;
  onSelect?: (key: string | undefined) => void;
  /** Shown in the detail pane while nothing is selected. */
  empty?: ReactNode;
  /** The back button's label on a narrow pane. */
  backLabel?: string;
};

/** A list beside the item it selects; one pane at a time when narrow. */
export function ListDetail<T>(props: ListDetailProps<T>) {
  const words = useWords();
  const {
    className,
    items,
    itemKey,
    label,
    meta,
    detail,
    selected: selectedProp,
    onSelect,
    empty = words.nothingSelected,
    backLabel = words.back,
    ...rest
  } = props;
  // The prop moves the selection when it changes, and does not hold it.
  const [{ selected, seed }, setSelection] = useReducer(
    replace<{ selected?: string; seed?: string }>,
    { selected: selectedProp, seed: selectedProp },
  );
  if (seed !== selectedProp)
    setSelection({ selected: selectedProp, seed: selectedProp });
  const current =
    selected === undefined
      ? undefined
      : items.find((item) => itemKey(item) === selected);
  const select = (key: string | undefined) => {
    setSelection({ selected: key, seed });
    onSelect?.(key);
  };

  return (
    <div
      {...rest}
      data-slot="list-detail"
      className={className}
      data-selected={current ? "" : undefined}
    >
      <ul data-slot="list-detail-list">
        {items.map((item) => {
          const key = itemKey(item);
          return (
            <li key={key}>
              <button
                type="button"
                aria-current={key === selected ? "true" : undefined}
                onClick={() => select(key)}
              >
                <span data-slot="list-detail-title">{label(item)}</span>
                {meta ? (
                  <span data-slot="list-detail-meta">{meta(item)}</span>
                ) : null}
              </button>
            </li>
          );
        })}
      </ul>
      <div data-slot="list-detail-pane">
        {current === undefined ? (
          <div data-slot="list-detail-empty">{empty}</div>
        ) : (
          <>
            <Button
              data-list-detail-back=""
              variant="ghost"
              size="sm"
              onClick={() => select(undefined)}
            >
              {backLabel}
            </Button>
            {detail(current)}
          </>
        )}
      </div>
    </div>
  );
}

export type HeroProps = Omit<ComponentProps<"section">, "title"> & {
  /** A short line above the title: a release, a category. */
  eyebrow?: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  /** Buttons or links, the primary one first. */
  actions?: ReactNode;
  /** A screenshot, video or illustration. */
  media?: ReactNode;
  /** A split hero keeps its copy at the start. */
  align?: "start" | "center";
  /** Where the media sits: under the copy, beside it, or behind it. */
  layout?: "stack" | "split" | "cover";
};

/** The section that opens a landing page. */
export function Hero({
  className,
  eyebrow,
  title,
  lead,
  actions,
  media,
  align,
  layout,
  ...rest
}: HeroProps) {
  const split = layout === "split" && !!media;
  const copy = (
    <Copy align={align === "center" && !split ? "center" : "start"}>
      {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
      <Heading level={1}>{title}</Heading>
      {lead ? <Lead>{lead}</Lead> : null}
      {actions ? <Actions>{actions}</Actions> : null}
    </Copy>
  );
  return (
    <section
      {...rest}
      data-slot="hero"
      className={className}
      data-align={align === "center" ? "center" : undefined}
      data-layout={layout && layout !== "stack" ? layout : undefined}
    >
      <div className="ui-page">
        {split ? (
          <Pair>
            {copy}
            <Media>{media}</Media>
          </Pair>
        ) : (
          <>
            {copy}
            {media ? <Media>{media}</Media> : null}
          </>
        )}
      </div>
    </section>
  );
}

export type Feature = {
  icon?: ReactNode;
  title: ReactNode;
  text: ReactNode;
  /** A screenshot or illustration: over the text in the grid, beside it in rows. */
  media?: ReactNode;
};

export type FeaturesProps = Omit<ComponentProps<"section">, "title"> &
  Titled & {
    items: Feature[];
    /** A grid of short items, or one row per item beside its media. */
    layout?: "grid" | "rows";
  };

/** A heading over short features, in a grid or in alternating rows. */
export function Features({
  className,
  title,
  description,
  items,
  layout,
  ...rest
}: FeaturesProps) {
  const rows = layout === "rows";
  return (
    <section
      {...rest}
      data-slot="features"
      className={className}
      data-layout={rows ? "rows" : undefined}
    >
      <div className="ui-page">
        <SectionHeader title={title} description={description} />
        <ul data-slot="features-grid">
          {items.map((item, i) => (
            <li key={i} data-slot="feature">
              <div data-slot="feature-text">
                {item.icon ? (
                  <span data-slot="feature-icon" aria-hidden="true">
                    {item.icon}
                  </span>
                ) : null}
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
              {item.media ? (
                <div data-slot="feature-media">{item.media}</div>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export type Step = { title: ReactNode; text: ReactNode };

export type StepsProps = Omit<ComponentProps<"section">, "title"> &
  Titled & {
    items: Step[];
  };

/** A heading over numbered steps, in order across or down the page. */
export function Steps({
  className,
  title,
  description,
  items,
  ...rest
}: StepsProps) {
  return (
    <section {...rest} data-slot="steps" className={className}>
      <div className="ui-page">
        <SectionHeader title={title} description={description} />
        <ol data-slot="steps-list">
          {items.map((item, i) => (
            <li key={i} data-slot="step">
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export type Testimonial = {
  quote: ReactNode;
  name: ReactNode;
  /** The person's role and company. */
  role?: ReactNode;
  avatar?: ReactNode;
};

export type TestimonialsProps = Omit<ComponentProps<"section">, "title"> &
  Partial<Titled> & {
    items: Testimonial[];
  };

/** Quotes from customers in a wall of cards. */
export function Testimonials({
  className,
  title,
  description,
  items,
  ...rest
}: TestimonialsProps) {
  return (
    <section {...rest} data-slot="testimonials" className={className}>
      <div className="ui-page">
        {title ? (
          <SectionHeader title={title} description={description} />
        ) : null}
        <ul data-slot="testimonials-list">
          {items.map((item, i) => (
            <li key={i}>
              <figure data-slot="testimonial">
                <blockquote>{item.quote}</blockquote>
                <figcaption>
                  {item.avatar}
                  <span>
                    <strong>{item.name}</strong>
                    {item.role ? <span>{item.role}</span> : null}
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export type CallToActionProps = Omit<ComponentProps<"section">, "title"> & {
  title: ReactNode;
  lead?: ReactNode;
  /** Buttons or links, the primary one first. */
  actions: ReactNode;
};

/** The closing band of a landing page: one line and its actions. */
export function CallToAction({
  className,
  title,
  lead,
  actions,
  ...rest
}: CallToActionProps) {
  return (
    <section {...rest} data-slot="cta" className={className}>
      <div className="ui-page">
        <div data-slot="cta-panel">
          <Heading>{title}</Heading>
          {lead ? <Lead>{lead}</Lead> : null}
          <Actions>{actions}</Actions>
        </div>
      </div>
    </section>
  );
}

/** A customer's name beside its mark. */
export type Logo = { name: string; icon?: IconNode };

export type LogoRowProps = ComponentProps<"section"> & {
  /** A line over the logos, such as "Used by". */
  label?: ReactNode;
  /** Logos drawn as a mark and a name, before any children. */
  logos?: readonly Logo[];
};

/** Customer or partner logos, muted, in one wrapping row. Its children are `<li>`s of your own. */
export function LogoRow({
  className,
  label,
  logos,
  children,
  ...rest
}: LogoRowProps) {
  return (
    <section {...rest} data-slot="logo-row" className={className}>
      <div className="ui-page">
        {label ? <p data-slot="logo-row-label">{label}</p> : null}
        <ul data-slot="logo-row-items">
          {logos?.map((logo) => (
            <li key={logo.name} data-slot="logo">
              {logo.icon ? <Icon icon={logo.icon} /> : null}
              {logo.name}
            </li>
          ))}
          {children}
        </ul>
      </div>
    </section>
  );
}

export type Plan = {
  name: ReactNode;
  /** The figure, such as "$20" or "Free". */
  price: ReactNode;
  /** Follows the price, such as "per month". */
  period?: ReactNode;
  description?: ReactNode;
  features: ReactNode[];
  /** The plan's calls to action, usually one Button or link, or two. */
  action: ReactNode;
  /** Outlines the plan. */
  featured?: boolean;
  /** A label above the plan name, featured or not. */
  badge?: ReactNode;
};

export type PricingProps = Omit<ComponentProps<"section">, "title"> &
  Partial<Titled> & {
    plans: Plan[];
    /** cards (default) boxes each plan; columns splits them by rules. */
    layout?: "cards" | "columns";
  };

/** Plans side by side, each with its price, features and call to action.
 * Without a title the plan names are h2, under the page's own h1. */
export function Pricing({
  className,
  title,
  description,
  plans,
  layout,
  ...rest
}: PricingProps) {
  const Name = title ? "h3" : "h2";
  return (
    <section
      {...rest}
      data-slot="pricing"
      data-layout={layout === "columns" ? "columns" : undefined}
      className={className}
    >
      <div className="ui-page">
        {title ? (
          <SectionHeader title={title} description={description} />
        ) : null}
        <ul data-slot="pricing-plans">
          {plans.map((plan, i) => (
            <li
              key={i}
              data-slot="plan"
              data-featured={plan.featured ? "" : undefined}
            >
              <Name data-slot="plan-name">
                {plan.name}
                {plan.badge ? (
                  <span data-slot="badge" data-tone="accent">
                    {plan.badge}
                  </span>
                ) : null}
              </Name>
              <p data-slot="plan-price">
                <strong>{plan.price}</strong>
                {plan.period}
              </p>
              {plan.description ? <p>{plan.description}</p> : null}
              <ul data-slot="plan-features">
                {plan.features.map((feature, f) => (
                  <li key={f}>{feature}</li>
                ))}
              </ul>
              <div data-slot="plan-actions">{plan.action}</div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export type Question = { question: ReactNode; answer: ReactNode };

export type FAQProps = Omit<ComponentProps<"section">, "title"> &
  Titled & {
    items: Question[];
  };

/** A heading beside an accordion of questions; stacked when narrow. */
export function FAQ({
  className,
  title,
  description,
  items,
  ...rest
}: FAQProps) {
  return (
    <section {...rest} data-slot="faq" className={className}>
      <div className="ui-page">
        <SectionHeader title={title} description={description} />
        <Accordion
          items={items.map((item, i) => ({
            value: `q${i}`,
            title: item.question,
            content: item.answer,
          }))}
        />
      </div>
    </section>
  );
}
