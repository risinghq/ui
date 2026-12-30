import type { Snippet } from "svelte";
// Written by scripts/svelte-from-solid.ts from packages/solid/src/blocks.tsx. Change that file and run `bun run svelte`.
import type { HTMLAttributes, HTMLFormAttributes } from "svelte/elements";

import type { Content, Without } from "../content.ts";
import type { StatProps } from "../elements.ts";
import type { IconNode } from "../icon.ts";

export type Attrs<E> = HTMLAttributes<E & EventTarget>;

export type Titled = {
  title: Content;
  description?: Content;
};

export type DashboardProps = Without<Attrs<HTMLDivElement>, "title"> &
  Titled & {
    actions?: Content;
    /** The headline figures, in one strip under the header. */
    stats?: StatProps[];
  };

export type SettingsPageProps = Without<Attrs<HTMLDivElement>, "title"> &
  Titled & {
    /** Links to the sections by id, shown beside them on wide screens. */
    nav?: { label: Content; href: string }[];
  };

export type SettingsSectionProps = Without<
  HTMLFormAttributes,
  "title" | "action"
> &
  Titled & {
    /** A line at the start of the footer, such as a limit or a docs link. */
    hint?: Content;
    /** The footer's end, usually the save button. */
    action?: Content;
  };

export type SettingsRowProps = Without<Attrs<HTMLDivElement>, "title"> & {
  label: Content;
  description?: Content;
  /** The id of the control, so the label focuses it. */
  for?: string;
};

export type ListDetailProps<T> = Without<Attrs<HTMLDivElement>, "children"> & {
  items: T[];
  /** A stable key per item; it names the selection. */
  itemKey: (item: T) => string;
  label: Snippet<[item: T]>;
  meta?: Snippet<[item: T]>;
  detail: Snippet<[item: T]>;
  /** The key selected at first; it follows the prop when the prop changes. */
  selected?: string;
  onSelect?: (key: string | undefined) => void;
  /** Shown in the detail pane while nothing is selected. */
  empty?: Content;
  /** The back button's label on a narrow pane. */
  backLabel?: string;
};

export type HeroProps = Without<Attrs<HTMLElement>, "title"> & {
  /** A short line above the title: a release, a category. */
  eyebrow?: Content;
  title: Content;
  lead?: Content;
  /** Buttons or links, the primary one first. */
  actions?: Content;
  /** A screenshot, video or illustration. */
  media?: Content;
  /** A split hero keeps its copy at the start. */
  align?: "start" | "center";
  /** Where the media sits: under the copy, beside it, or behind it. */
  layout?: "stack" | "split" | "cover";
};

export type Feature = {
  icon?: Content;
  title: Content;
  text: Content;
  /** A screenshot or illustration: over the text in the grid, beside it in rows. */
  media?: Content;
};

export type FeaturesProps = Without<Attrs<HTMLElement>, "title"> &
  Titled & {
    items: Feature[];
    /** A grid of short items, or one row per item beside its media. */
    layout?: "grid" | "rows";
  };

export type Step = { title: Content; text: Content };

export type StepsProps = Without<Attrs<HTMLElement>, "title"> &
  Titled & {
    items: Step[];
  };

export type Testimonial = {
  quote: Content;
  name: Content;
  /** The person's role and company. */
  role?: Content;
  avatar?: Content;
};

export type TestimonialsProps = Without<Attrs<HTMLElement>, "title"> &
  Partial<Titled> & {
    items: Testimonial[];
  };

export type CallToActionProps = Without<Attrs<HTMLElement>, "title"> & {
  title: Content;
  lead?: Content;
  /** Buttons or links, the primary one first. */
  actions: Content;
};

/** A customer's name beside its mark. */
export type Logo = { name: string; icon?: IconNode };

export type LogoRowProps = Attrs<HTMLElement> & {
  /** A line over the logos, such as "Used by". */
  label?: Content;
  /** Logos drawn as a mark and a name, before any children. */
  logos?: readonly Logo[];
};

export type Plan = {
  name: Content;
  /** The figure, such as "$20" or "Free". */
  price: Content;
  /** Follows the price, such as "per month". */
  period?: Content;
  description?: Content;
  features: Content[];
  /** The plan's calls to action, usually one Button or link, or two. */
  action: Content;
  /** Outlines the plan. */
  featured?: boolean;
  /** A label above the plan name, featured or not. */
  badge?: Content;
};

export type PricingProps = Without<Attrs<HTMLElement>, "title"> &
  Partial<Titled> & {
    plans: Plan[];
    /** cards (default) boxes each plan; columns splits them by rules. */
    layout?: "cards" | "columns";
  };

export type Question = { question: Content; answer: Content };

export type FAQProps = Without<Attrs<HTMLElement>, "title"> &
  Titled & {
    items: Question[];
  };
