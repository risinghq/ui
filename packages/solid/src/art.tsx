// Pictures of a product made from its own interface, styled by the theme's
// art.css. A vignette holds real parts and reads as one image.

import "@risinghq/ui/theme/motion.css";
import "@risinghq/ui/theme/art.css";
import { Dynamic, type JSX } from "@solidjs/web";
import { For, Show, omit, children } from "solid-js";

import { Icon, type IconNode } from "./icon.tsx";

type Attrs<E> = JSX.HTMLAttributes<E>;

/** An icon's data, or a short text such as a file type. */
export type Glyph = IconNode | string;

function Drawn(props: { glyph: Glyph }) {
  return (
    <>
      {typeof props.glyph === "string" ? (
        props.glyph
      ) : (
        <Icon icon={props.glyph} />
      )}
    </>
  );
}

export type VignetteProps = Omit<Attrs<HTMLDivElement>, "style"> & {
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
export function Vignette(props: VignetteProps) {
  const rest = omit(
    props,
    "label",
    "width",
    "height",
    "min",
    "fade",
    "children",
  );
  return (
    <div
      {...rest}
      data-slot="vignette"
      data-fade={props.fade}
      role="img"
      aria-label={props.label}
      style={{
        "--art-width": props.width,
        "--art-height": props.height,
        "--art-min": props.min ?? 0.6,
      }}
    >
      <div data-slot="vignette-frame">
        <div data-slot="vignette-stage" inert>
          {props.children}
        </div>
      </div>
    </div>
  );
}

export type AppWindowProps = Omit<Attrs<HTMLDivElement>, "title"> & {
  title?: JSX.Element;
  /** Buttons or icons at the end of the bar. */
  actions?: JSX.Element;
  /** Draws the three window dots. */
  dots?: boolean;
};

export function AppWindow(props: AppWindowProps) {
  const rest = omit(props, "title", "actions", "dots", "children");
  const title = children(() => props.title);
  const actions = children(() => props.actions);
  return (
    <div {...rest} data-slot="app-window">
      <Show when={title() || actions() || props.dots}>
        <div data-slot="app-window-bar">
          <Show when={props.dots}>
            <span data-slot="app-window-dots" />
          </Show>
          <span data-slot="app-window-title">{title()}</span>
          <Show when={actions()}>
            <span data-slot="app-window-actions">{actions()}</span>
          </Show>
        </div>
      </Show>
      {props.children}
    </div>
  );
}

export type FeatureGridProps = Attrs<HTMLDivElement> & { columns?: 2 | 3 };

/** Tiles that share their borders, in one column on a narrow page. */
export function FeatureGrid(props: FeatureGridProps) {
  const rest = omit(props, "columns", "children");
  return (
    <div {...rest} data-slot="feature-grid" data-columns={props.columns ?? 2}>
      <div data-slot="feature-tiles">{props.children}</div>
    </div>
  );
}

export type FeatureTileProps = Omit<Attrs<HTMLElement>, "title"> & {
  title: string;
  /** The sentence that follows the title. */
  text: JSX.Element;
  /** The page the whole tile links to. */
  href?: string;
  badge?: JSX.Element;
  /** How many columns the tile takes. */
  span?: 1 | 2 | 3;
  level?: 2 | 3 | 4;
  /** A small label over the title, such as an icon and two words. */
  eyebrow?: JSX.Element;
  /** Below the words, the picture runs to the tile's edges. */
  art?: "above" | "below";
  /** The link's words. Without them the link is an arrow. */
  more?: string;
  /** Centres the words. An arrow link has no room beside centred words, so
   * pass `more` for a tile that links. */
  align?: "start" | "center";
};

/** A picture with a title and one sentence. The children are the picture. */
export function FeatureTile(props: FeatureTileProps) {
  const rest = omit(
    props,
    "title",
    "text",
    "href",
    "badge",
    "span",
    "level",
    "eyebrow",
    "art",
    "more",
    "align",
    "children",
  );
  const below = () => props.art === "below";
  const picture = () => <div data-slot="feature-art">{props.children}</div>;
  return (
    <article
      {...rest}
      data-slot="feature-tile"
      data-span={props.span}
      data-art={below() ? "below" : undefined}
      data-align={props.align === "center" ? "center" : undefined}
    >
      <Show when={props.badge}>
        {(badge) => <span data-slot="feature-badge">{badge()}</span>}
      </Show>
      <Show when={!below()}>{picture()}</Show>
      <div data-slot="feature-caption">
        <Show when={props.eyebrow}>
          {(eyebrow) => <span data-slot="feature-eyebrow">{eyebrow()}</span>}
        </Show>
        <Dynamic component={`h${props.level ?? 3}`}>{props.title}</Dynamic>{" "}
        <p>{props.text}</p>
        <Show when={props.href && props.more}>
          <a data-slot="feature-more" href={props.href}>
            {props.more}
          </a>
        </Show>
      </div>
      <Show when={below()}>{picture()}</Show>
      <Show when={props.href && !props.more}>
        <a data-slot="feature-link" href={props.href} aria-label={props.title}>
          <svg
            viewBox="0 0 16 16"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M3 8h10M9 4l4 4-4 4" />
          </svg>
        </a>
      </Show>
    </article>
  );
}

export type PipelineStep = { label: string; icon?: IconNode };

export type PipelineProps = Attrs<HTMLOListElement> & {
  steps: readonly PipelineStep[];
  /** Draws lines from every step to the block under the row. */
  feedback?: boolean;
};

export function Pipeline(props: PipelineProps) {
  const rest = omit(props, "steps", "feedback");
  return (
    <ol
      {...rest}
      data-slot="pipeline"
      data-feedback={props.feedback ? "" : undefined}
    >
      <For each={props.steps}>
        {(step) => (
          <li>
            <span data-slot="pipeline-step">
              <Show when={step.icon}>{(icon) => <Icon icon={icon()} />}</Show>
              {step.label}
            </span>
            <span data-slot="pipeline-arrow" />
            <span data-slot="pipeline-riser" />
          </li>
        )}
      </For>
    </ol>
  );
}

export type OrbitProps = Attrs<HTMLDivElement> & {
  label: string;
  center?: JSX.Element;
  /** The items on each ring, from the outside in. */
  rings: readonly (readonly Glyph[])[];
};

/** Items that circle a centre. They hold still under reduced motion. */
export function Orbit(props: OrbitProps) {
  const rest = omit(props, "label", "center", "rings");
  return (
    <div {...rest} data-slot="orbit" role="img" aria-label={props.label}>
      <For each={props.rings}>
        {(items, ring) => (
          <span data-slot="orbit-ring" style={{ "--ring": ring() }}>
            <For each={items}>
              {(item, index) => (
                <span
                  data-slot="orbit-item"
                  style={{ "--turn": index() / items.length }}
                >
                  <span>
                    <Drawn glyph={item} />
                  </span>
                </span>
              )}
            </For>
          </span>
        )}
      </For>
      <span data-slot="orbit-center">{props.center}</span>
    </div>
  );
}

/** A card with the edges of more cards behind it. */
export function CardPile(props: Attrs<HTMLDivElement> & { behind?: number }) {
  const rest = omit(props, "behind", "children");
  return (
    <div {...rest} data-slot="card-pile">
      <For
        each={Array.from(
          { length: props.behind ?? 2 },
          (_, i) => (props.behind ?? 2) - i,
        )}
      >
        {(depth) => (
          <span data-slot="card-pile-back" style={{ "--depth": depth }} />
        )}
      </For>
      <div data-slot="card-pile-front">{props.children}</div>
    </div>
  );
}

export type IconWallProps = Attrs<HTMLDivElement> & {
  label: string;
  rows: readonly (readonly Glyph[])[];
  center?: JSX.Element;
};

/** Rows of app tiles that fade out around one large tile. */
export function IconWall(props: IconWallProps) {
  const rest = omit(props, "label", "rows", "center");
  return (
    <div {...rest} data-slot="icon-wall" role="img" aria-label={props.label}>
      <For each={props.rows}>
        {(row) => (
          <div data-slot="icon-wall-row">
            <For each={row}>
              {(icon) => (
                <span data-slot="icon-wall-tile">
                  <Drawn glyph={icon} />
                </span>
              )}
            </For>
          </div>
        )}
      </For>
      <Show when={props.center}>
        {(center) => <span data-slot="icon-wall-center">{center()}</span>}
      </Show>
    </div>
  );
}

export type FlockProps = Attrs<HTMLDivElement> & {
  glyph: Glyph;
  /** Where each copy rests, as percentages of the box: `[x, y]`. */
  points: readonly (readonly [number, number])[];
  /** The side the copies come in from. */
  from?: "left" | "right";
};

/** Copies of one glyph that fly in from a side, blurred, and settle on their
    points once the box scrolls into view. Decoration, hidden from readers. */
export function Flock(props: FlockProps) {
  const rest = omit(props, "glyph", "points", "from");
  return (
    <div
      {...rest}
      data-slot="flock"
      data-stagger={`${props.from ?? "left"} blur`}
      data-onview
      aria-hidden="true"
    >
      <For each={props.points}>
        {(point) => (
          <span
            data-slot="flock-item"
            style={{ "--x": `${point[0]}%`, "--y": `${point[1]}%` }}
          >
            <Drawn glyph={props.glyph} />
          </span>
        )}
      </For>
    </div>
  );
}
