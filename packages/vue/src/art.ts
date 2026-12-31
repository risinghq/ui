// Written by scripts/vue-from-solid.ts from packages/solid/src/art.tsx.
// Change that file and run `bun run vue`.

// Pictures of a product made from its own interface, styled by the theme's
// art.css. A vignette holds real parts and reads as one image.

import { component, type Attrs, type Child } from "./component.ts";
import { Icon, type IconNode } from "./icon.ts";

import "@risinghq/ui/theme/motion.css";
import "@risinghq/ui/theme/art.css";

import { given, h, omit } from "./part.ts";

/** An icon's data, or a short text such as a file type. */
export type Glyph = IconNode | string;

const Drawn = component<{ glyph: Glyph }>((props) => {
  return [
    typeof props.glyph === "string"
      ? props.glyph
      : h(Icon, { icon: props.glyph }),
  ];
});

export type VignetteProps = Omit<Attrs, "style"> & {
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
export const Vignette = component<VignetteProps>((props, { slots }) => {
  const rest = () =>
    omit(props, "label", "width", "height", "min", "fade", "children");
  return h(
    "div",
    {
      ...rest(),
      "data-slot": "vignette",
      "data-fade": props.fade,
      role: "img",
      "aria-label": props.label,
      style: {
        "--art-width": props.width,
        "--art-height": props.height,
        "--art-min": props.min ?? 0.6,
      },
    },
    [
      h("div", { "data-slot": "vignette-frame" }, [
        h("div", { "data-slot": "vignette-stage", inert: true }, [
          slots.default?.(),
        ]),
      ]),
    ],
  );
});

export type AppWindowProps = Omit<Attrs, "title"> & {
  title?: Child;
  /** Buttons or icons at the end of the bar. */
  actions?: Child;
  /** Draws the three window dots. */
  dots?: boolean;
};

export const AppWindow = component<AppWindowProps>(
  (props, { slots }) => {
    const rest = () => omit(props, "title", "actions", "dots", "children");
    const title = () => props.title;
    const actions = () => props.actions;
    return h("div", { ...rest(), "data-slot": "app-window" }, [
      title() || actions() || props.dots
        ? h("div", { "data-slot": "app-window-bar" }, [
            props.dots ? h("span", { "data-slot": "app-window-dots" }) : null,
            h("span", { "data-slot": "app-window-title" }, [title()]),
            actions()
              ? h("span", { "data-slot": "app-window-actions" }, [actions()])
              : null,
          ])
        : null,
      slots.default?.(),
    ]);
  },
  ["dots"],
);

export type FeatureGridProps = Attrs & { columns?: 2 | 3 };

/** Tiles that share their borders, in one column on a narrow page. */
export const FeatureGrid = component<FeatureGridProps>((props, { slots }) => {
  const rest = () => omit(props, "columns", "children");
  return h(
    "div",
    {
      ...rest(),
      "data-slot": "feature-grid",
      "data-columns": props.columns ?? 2,
    },
    [h("div", { "data-slot": "feature-tiles" }, [slots.default?.()])],
  );
});

export type FeatureTileProps = Omit<Attrs, "title"> & {
  title: string;
  /** The sentence that follows the title. */
  text: Child;
  /** The page the whole tile links to. */
  href?: string;
  badge?: Child;
  /** How many columns the tile takes. */
  span?: 1 | 2 | 3;
  level?: 2 | 3 | 4;
  /** A small label over the title, such as an icon and two words. */
  eyebrow?: Child;
  /** Below the words, the picture runs to the tile's edges. */
  art?: "above" | "below";
  /** The link's words. Without them the link is an arrow. */
  more?: string;
  /** Centres the words. An arrow link has no room beside centred words, so
   * pass `more` for a tile that links. */
  align?: "start" | "center";
};

/** A picture with a title and one sentence. The children are the picture. */
export const FeatureTile = component<FeatureTileProps>((props, { slots }) => {
  const rest = () =>
    omit(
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
  const picture = () =>
    h("div", { "data-slot": "feature-art" }, [slots.default?.()]);
  return h(
    "article",
    {
      ...rest(),
      "data-slot": "feature-tile",
      "data-span": props.span,
      "data-art": below() ? "below" : undefined,
      "data-align": props.align === "center" ? "center" : undefined,
    },
    [
      given(props.badge, (badge) =>
        h("span", { "data-slot": "feature-badge" }, [badge]),
      ),
      !below() ? picture() : null,
      h("div", { "data-slot": "feature-caption" }, [
        given(props.eyebrow, (eyebrow) =>
          h("span", { "data-slot": "feature-eyebrow" }, [eyebrow]),
        ),
        h(`h${props.level ?? 3}`, null, [props.title]),
        " ",
        h("p", null, [props.text]),
        props.href && props.more
          ? h("a", { "data-slot": "feature-more", href: props.href }, [
              props.more,
            ])
          : null,
      ]),
      below() ? picture() : null,
      props.href && !props.more
        ? h(
            "a",
            {
              "data-slot": "feature-link",
              href: props.href,
              "aria-label": props.title,
            },
            [
              h(
                "svg",
                {
                  viewBox: "0 0 16 16",
                  width: "16",
                  height: "16",
                  fill: "none",
                  stroke: "currentColor",
                  "stroke-width": "1.5",
                  "stroke-linecap": "round",
                  "stroke-linejoin": "round",
                  "aria-hidden": "true",
                },
                [h("path", { d: "M3 8h10M9 4l4 4-4 4" })],
              ),
            ],
          )
        : null,
    ],
  );
});

export type PipelineStep = { label: string; icon?: IconNode };

export type PipelineProps = Attrs & {
  steps: readonly PipelineStep[];
  /** Draws lines from every step to the block under the row. */
  feedback?: boolean;
};

export const Pipeline = component<PipelineProps>(
  (props) => {
    const rest = () => omit(props, "steps", "feedback");
    return h(
      "ol",
      {
        ...rest(),
        "data-slot": "pipeline",
        "data-feedback": props.feedback ? "" : undefined,
      },
      [
        props.steps.map((step) =>
          h("li", null, [
            h("span", { "data-slot": "pipeline-step" }, [
              given(step.icon, (icon) => h(Icon, { icon })),
              step.label,
            ]),
            h("span", { "data-slot": "pipeline-arrow" }),
            h("span", { "data-slot": "pipeline-riser" }),
          ]),
        ),
      ],
    );
  },
  ["feedback"],
);

export type OrbitProps = Attrs & {
  label: string;
  center?: Child;
  /** The items on each ring, from the outside in. */
  rings: readonly (readonly Glyph[])[];
};

/** Items that circle a centre. They hold still under reduced motion. */
export const Orbit = component<OrbitProps>((props) => {
  const rest = () => omit(props, "label", "center", "rings");
  return h(
    "div",
    { ...rest(), "data-slot": "orbit", role: "img", "aria-label": props.label },
    [
      props.rings.map((items, ring) =>
        h("span", { "data-slot": "orbit-ring", style: { "--ring": ring } }, [
          items.map((item, index) =>
            h(
              "span",
              {
                "data-slot": "orbit-item",
                style: { "--turn": index / items.length },
              },
              [h("span", null, [h(Drawn, { glyph: item })])],
            ),
          ),
        ]),
      ),
      h("span", { "data-slot": "orbit-center" }, [props.center]),
    ],
  );
});

/** A card with the edges of more cards behind it. */
export const CardPile = component<Attrs & { behind?: number }>(
  (props, { slots }) => {
    const rest = () => omit(props, "behind", "children");
    return h("div", { ...rest(), "data-slot": "card-pile" }, [
      Array.from(
        { length: props.behind ?? 2 },
        (_, i) => (props.behind ?? 2) - i,
      ).map((depth) =>
        h("span", {
          "data-slot": "card-pile-back",
          style: { "--depth": depth },
        }),
      ),
      h("div", { "data-slot": "card-pile-front" }, [slots.default?.()]),
    ]);
  },
);

export type IconWallProps = Attrs & {
  label: string;
  rows: readonly (readonly Glyph[])[];
  center?: Child;
};

/** Rows of app tiles that fade out around one large tile. */
export const IconWall = component<IconWallProps>((props) => {
  const rest = () => omit(props, "label", "rows", "center");
  return h(
    "div",
    {
      ...rest(),
      "data-slot": "icon-wall",
      role: "img",
      "aria-label": props.label,
    },
    [
      props.rows.map((row) =>
        h("div", { "data-slot": "icon-wall-row" }, [
          row.map((icon) =>
            h("span", { "data-slot": "icon-wall-tile" }, [
              h(Drawn, { glyph: icon }),
            ]),
          ),
        ]),
      ),
      given(props.center, (center) =>
        h("span", { "data-slot": "icon-wall-center" }, [center]),
      ),
    ],
  );
});

export type FlockProps = Attrs & {
  glyph: Glyph;
  /** Where each copy rests, as percentages of the box: `[x, y]`. */
  points: readonly (readonly [number, number])[];
  /** The side the copies come in from. */
  from?: "left" | "right";
};

/** Copies of one glyph that fly in from a side, blurred, and settle on their
    points once the box scrolls into view. Decoration, hidden from readers. */
export const Flock = component<FlockProps>((props) => {
  const rest = () => omit(props, "glyph", "points", "from");
  return h(
    "div",
    {
      ...rest(),
      "data-slot": "flock",
      "data-stagger": `${props.from ?? "left"} blur`,
      "data-onview": "",
      "aria-hidden": "true",
    },
    [
      props.points.map((point) =>
        h(
          "span",
          {
            "data-slot": "flock-item",
            style: { "--x": `${point[0]}%`, "--y": `${point[1]}%` },
          },
          [h(Drawn, { glyph: props.glyph })],
        ),
      ),
    ],
  );
});
