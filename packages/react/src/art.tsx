// Pictures of a product made from its own interface, styled by the theme's
// art.css. A vignette holds real parts and reads as one image.

import "@risinghq/ui/theme/motion.css";
import "@risinghq/ui/theme/art.css";
import type { ComponentProps, CSSProperties, ReactNode } from "react";

import { Icon, type IconNode } from "./icon.tsx";

const vars = (values: Record<string, number>) => values as CSSProperties;

/** An icon's data, or a short text such as a file type. */
export type Glyph = IconNode | string;

const drawn = (glyph: Glyph) =>
  typeof glyph === "string" ? glyph : <Icon icon={glyph} />;

export type VignetteProps = Omit<ComponentProps<"div">, "style"> & {
  /** What the picture shows, for a reader who cannot see it. */
  label: string;
  /** The size the children are laid out at, in pixels. */
  width: number;
  height: number;
  /** The smallest scale. Below it the picture is cropped instead. */
  min?: number;
  fade?: "bottom" | "right" | "corner" | "edges";
};

/** Lays out its children at a fixed size and scales them to the space. */
export function Vignette({
  label,
  width,
  height,
  min = 0.6,
  fade,
  children,
  ...rest
}: VignetteProps) {
  return (
    <div
      {...rest}
      data-slot="vignette"
      data-fade={fade}
      role="img"
      aria-label={label}
      style={vars({
        "--art-width": width,
        "--art-height": height,
        "--art-min": min,
      })}
    >
      <div data-slot="vignette-frame">
        <div data-slot="vignette-stage" inert>
          {children}
        </div>
      </div>
    </div>
  );
}

export type AppWindowProps = Omit<ComponentProps<"div">, "title"> & {
  title?: ReactNode;
  /** Buttons or icons at the end of the bar. */
  actions?: ReactNode;
  /** Draws the three window dots. */
  dots?: boolean;
};

export function AppWindow({
  title,
  actions,
  dots,
  children,
  ...rest
}: AppWindowProps) {
  return (
    <div {...rest} data-slot="app-window">
      {title || actions || dots ? (
        <div data-slot="app-window-bar">
          {dots ? <span data-slot="app-window-dots" /> : null}
          <span data-slot="app-window-title">{title}</span>
          {actions ? (
            <span data-slot="app-window-actions">{actions}</span>
          ) : null}
        </div>
      ) : null}
      {children}
    </div>
  );
}

export type FeatureGridProps = ComponentProps<"div"> & { columns?: 2 | 3 };

/** Tiles that share their borders, in one column on a narrow page. */
export function FeatureGrid({
  columns = 2,
  children,
  ...rest
}: FeatureGridProps) {
  return (
    <div {...rest} data-slot="feature-grid" data-columns={columns}>
      <div data-slot="feature-tiles">{children}</div>
    </div>
  );
}

export type FeatureTileProps = Omit<ComponentProps<"article">, "title"> & {
  title: string;
  /** The sentence that follows the title. */
  text: ReactNode;
  /** The page the whole tile links to. */
  href?: string;
  badge?: ReactNode;
  /** How many columns the tile takes. */
  span?: 1 | 2 | 3;
  level?: 2 | 3 | 4;
  /** A small label over the title, such as an icon and two words. */
  eyebrow?: ReactNode;
  /** Below the words, the picture runs to the tile's edges. */
  art?: "above" | "below";
  /** The link's words. Without them the link is an arrow. */
  more?: string;
  /** Centres the words. An arrow link has no room beside centred words, so
   * pass `more` for a tile that links. */
  align?: "start" | "center";
};

/** A picture with a title and one sentence. The children are the picture. */
export function FeatureTile({
  title,
  text,
  href,
  badge,
  span,
  level = 3,
  eyebrow,
  art = "above",
  more,
  align = "start",
  children,
  ...rest
}: FeatureTileProps) {
  const Heading = `h${level}` as const;
  const below = art === "below";
  const picture = <div data-slot="feature-art">{children}</div>;
  return (
    <article
      {...rest}
      data-slot="feature-tile"
      data-span={span}
      data-art={below ? "below" : undefined}
      data-align={align === "center" ? "center" : undefined}
    >
      {badge ? <span data-slot="feature-badge">{badge}</span> : null}
      {below ? null : picture}
      <div data-slot="feature-caption">
        {eyebrow ? <span data-slot="feature-eyebrow">{eyebrow}</span> : null}
        <Heading>{title}</Heading> <p>{text}</p>
        {href && more ? (
          <a data-slot="feature-more" href={href}>
            {more}
          </a>
        ) : null}
      </div>
      {below ? picture : null}
      {href && !more ? (
        <a data-slot="feature-link" href={href} aria-label={title}>
          <svg
            viewBox="0 0 16 16"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 8h10M9 4l4 4-4 4" />
          </svg>
        </a>
      ) : null}
    </article>
  );
}

export type PipelineStep = { label: string; icon?: IconNode };

export type PipelineProps = ComponentProps<"ol"> & {
  steps: readonly PipelineStep[];
  /** Draws lines from every step to the block under the row. */
  feedback?: boolean;
};

export function Pipeline({ steps, feedback, ...rest }: PipelineProps) {
  return (
    <ol
      {...rest}
      data-slot="pipeline"
      data-feedback={feedback ? "" : undefined}
    >
      {steps.map((step) => (
        <li key={step.label}>
          <span data-slot="pipeline-step">
            {step.icon ? <Icon icon={step.icon} /> : null}
            {step.label}
          </span>
          <span data-slot="pipeline-arrow" />
          <span data-slot="pipeline-riser" />
        </li>
      ))}
    </ol>
  );
}

export type OrbitProps = ComponentProps<"div"> & {
  label: string;
  center?: ReactNode;
  /** The items on each ring, from the outside in. */
  rings: readonly (readonly Glyph[])[];
};

/** Items that circle a centre. They hold still under reduced motion. */
export function Orbit({ label, center, rings, ...rest }: OrbitProps) {
  return (
    <div {...rest} data-slot="orbit" role="img" aria-label={label}>
      {rings.map((items, ring) => (
        <span
          key={ring}
          data-slot="orbit-ring"
          style={vars({ "--ring": ring })}
        >
          {items.map((item, index) => (
            <span
              key={index}
              data-slot="orbit-item"
              style={vars({ "--turn": index / items.length })}
            >
              <span>{drawn(item)}</span>
            </span>
          ))}
        </span>
      ))}
      <span data-slot="orbit-center">{center}</span>
    </div>
  );
}

/** A card with the edges of more cards behind it. */
export function CardPile({
  behind = 2,
  children,
  ...rest
}: ComponentProps<"div"> & { behind?: number }) {
  return (
    <div {...rest} data-slot="card-pile">
      {Array.from({ length: behind }, (_, i) => (
        <span
          key={i}
          data-slot="card-pile-back"
          style={vars({ "--depth": behind - i })}
        />
      ))}
      <div data-slot="card-pile-front">{children}</div>
    </div>
  );
}

export type IconWallProps = ComponentProps<"div"> & {
  label: string;
  rows: readonly (readonly Glyph[])[];
  center?: ReactNode;
};

/** Rows of app tiles that fade out around one large tile. */
export function IconWall({ label, rows, center, ...rest }: IconWallProps) {
  return (
    <div {...rest} data-slot="icon-wall" role="img" aria-label={label}>
      {rows.map((row, r) => (
        <div key={r} data-slot="icon-wall-row">
          {row.map((icon, i) => (
            <span key={i} data-slot="icon-wall-tile">
              {drawn(icon)}
            </span>
          ))}
        </div>
      ))}
      {center ? <span data-slot="icon-wall-center">{center}</span> : null}
    </div>
  );
}

export type FlockProps = ComponentProps<"div"> & {
  glyph: Glyph;
  /** Where each copy rests, as percentages of the box: `[x, y]`. */
  points: readonly (readonly [number, number])[];
  /** The side the copies come in from. */
  from?: "left" | "right";
};

/** Copies of one glyph that fly in from a side, blurred, and settle on their
    points once the box scrolls into view. Decoration, hidden from readers. */
export function Flock({ glyph, points, from = "left", ...rest }: FlockProps) {
  return (
    <div
      {...rest}
      data-slot="flock"
      data-stagger={`${from} blur`}
      data-onview=""
      aria-hidden="true"
    >
      {points.map(([x, y], i) => (
        <span
          key={i}
          data-slot="flock-item"
          style={{ "--x": `${x}%`, "--y": `${y}%` } as CSSProperties}
        >
          {drawn(glyph)}
        </span>
      ))}
    </div>
  );
}
