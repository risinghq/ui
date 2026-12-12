// Whole page sections styled by the theme's blocks.css. App blocks fill a
// Main; site blocks are each one section of a marketing page. Every block
// takes data and slots, so a page is a list of blocks with its copy.

import { Children, useState, type ComponentProps, type ReactNode } from "react";

import { Button } from "./button.tsx";
import { cx } from "./cx.ts";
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
import { PageHeader, SectionHeader } from "./layout.tsx";

type Heading = {
  title: ReactNode;
  description?: ReactNode;
};

export type DashboardProps = Omit<ComponentProps<"div">, "title"> &
  Heading & {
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
    <div {...rest} className={cx("dashboard", className)}>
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
    <div {...rest} className={cx("stat-row", className)}>
      {stats.map((stat, i) => (
        <Stat key={i} {...stat} />
      ))}
    </div>
  );
}

export type SettingsPageProps = Omit<ComponentProps<"div">, "title"> &
  Heading & {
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
  return (
    <div {...rest} className={cx("settings", className)}>
      <PageHeader title={title} description={description} />
      {nav?.length ? (
        <nav className="settings-nav" aria-label="Settings">
          {nav.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>
      ) : null}
      <div className="settings-sections">{children}</div>
    </div>
  );
}

export type SettingsSectionProps = Omit<
  ComponentProps<"form">,
  "title" | "action"
> &
  Heading & {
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
      className={cx("settings-section", className)}
    >
      <CardHeader>
        <CardTitle level={2}>{title}</CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
      </CardHeader>
      <CardContent>{children}</CardContent>
      {hint || action ? (
        <CardFooter>
          <p className="settings-hint">{hint}</p>
          {action}
        </CardFooter>
      ) : null}
    </form>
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
export function ListDetail<T>({
  className,
  items,
  itemKey,
  label,
  meta,
  detail,
  selected: selectedProp,
  onSelect,
  empty = "Nothing selected",
  backLabel = "Back",
  ...rest
}: ListDetailProps<T>) {
  const [selected, setSelected] = useState(selectedProp);
  const [seed, setSeed] = useState(selectedProp);
  if (seed !== selectedProp) {
    setSeed(selectedProp);
    setSelected(selectedProp);
  }
  const current =
    selected === undefined
      ? undefined
      : items.find((item) => itemKey(item) === selected);
  const select = (key: string | undefined) => {
    setSelected(key);
    onSelect?.(key);
  };

  return (
    <div
      {...rest}
      className={cx("list-detail", className)}
      data-selected={current ? "" : undefined}
    >
      <ul className="list-detail-list">
        {items.map((item) => {
          const key = itemKey(item);
          return (
            <li key={key}>
              <button
                type="button"
                aria-current={key === selected ? "true" : undefined}
                onClick={() => select(key)}
              >
                <span className="list-detail-title">{label(item)}</span>
                {meta ? (
                  <span className="list-detail-meta">{meta(item)}</span>
                ) : null}
              </button>
            </li>
          );
        })}
      </ul>
      <div className="list-detail-pane">
        {current === undefined ? (
          <div className="list-detail-empty">{empty}</div>
        ) : (
          <>
            <Button
              className="list-detail-back"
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
  /** A screenshot or video under the copy. */
  media?: ReactNode;
  align?: "start" | "center";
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
  ...rest
}: HeroProps) {
  return (
    <section
      {...rest}
      className={cx("hero", className)}
      data-align={align === "center" ? "center" : undefined}
    >
      <div className="page">
        {eyebrow ? <p className="hero-eyebrow">{eyebrow}</p> : null}
        <h1>{title}</h1>
        {lead ? <p className="lead">{lead}</p> : null}
        {actions ? <div className="cluster">{actions}</div> : null}
        {media ? <div className="hero-media">{media}</div> : null}
      </div>
    </section>
  );
}

export type Feature = {
  icon?: ReactNode;
  title: ReactNode;
  text: ReactNode;
};

export type FeaturesProps = Omit<ComponentProps<"section">, "title"> &
  Heading & {
    items: Feature[];
  };

/** A heading over a grid of short features, each with an optional icon. */
export function Features({
  className,
  title,
  description,
  items,
  ...rest
}: FeaturesProps) {
  return (
    <section {...rest} className={cx("features", className)}>
      <div className="page">
        <SectionHeader title={title} description={description} />
        <ul className="features-grid">
          {items.map((item, i) => (
            <li key={i} className="feature">
              {item.icon ? (
                <span className="feature-icon" aria-hidden="true">
                  {item.icon}
                </span>
              ) : null}
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export type LogoRowProps = ComponentProps<"section"> & {
  /** A line over the logos, such as "Used by". */
  label?: ReactNode;
};

/** Customer or partner logos, muted, in one wrapping row. Each child is a logo. */
export function LogoRow({ className, label, children, ...rest }: LogoRowProps) {
  return (
    <section {...rest} className={cx("logo-row", className)}>
      <div className="page">
        {label ? <p className="logo-row-label">{label}</p> : null}
        <ul className="logo-row-items">
          {Children.map(children, (logo) => (
            <li>{logo}</li>
          ))}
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
  /** The plan's call to action, usually a Button or link. */
  action: ReactNode;
  /** Outlines the plan and adds a badge. */
  featured?: boolean;
  badge?: ReactNode;
};

export type PricingProps = Omit<ComponentProps<"section">, "title"> &
  Heading & {
    plans: Plan[];
  };

/** Plans side by side, each with its price, features and call to action. */
export function Pricing({
  className,
  title,
  description,
  plans,
  ...rest
}: PricingProps) {
  return (
    <section {...rest} className={cx("pricing", className)}>
      <div className="page">
        <SectionHeader title={title} description={description} />
        <ul className="pricing-plans">
          {plans.map((plan, i) => (
            <li
              key={i}
              className="plan"
              data-featured={plan.featured ? "" : undefined}
            >
              <h3>
                {plan.name}
                {plan.featured && plan.badge ? (
                  <span data-slot="badge" data-tone="accent">
                    {plan.badge}
                  </span>
                ) : null}
              </h3>
              <p className="plan-price">
                <strong>{plan.price}</strong>
                {plan.period}
              </p>
              {plan.description ? <p>{plan.description}</p> : null}
              <ul className="plan-features">
                {plan.features.map((feature, f) => (
                  <li key={f}>{feature}</li>
                ))}
              </ul>
              {plan.action}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export type Question = { question: ReactNode; answer: ReactNode };

export type FAQProps = Omit<ComponentProps<"section">, "title"> &
  Heading & {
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
    <section {...rest} className={cx("faq", className)}>
      <div className="page">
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
