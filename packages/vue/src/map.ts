// Written by scripts/vue-from-solid.ts from packages/solid/src/map.tsx.
// Change that file and run `bun run vue`.

// A map of pins, lines and areas. The pins and the popup are elements of the
// page; @risinghq/ui/map draws the ground and keeps them in place.

import {
  MAP_LABELS,
  mountMap,
  type MapArea,
  type MapController,
  type MapLabels,
  type MapOptions,
  type MapPin,
} from "@risinghq/ui/map";
import { useId } from "vue";

import { type Attrs, type Child } from "./component.ts";
import { Close, Fit, Minus, Plus } from "./icons.ts";

import "@risinghq/ui/theme/components.css";
import "@risinghq/ui/theme/map.css";

import {
  createEffect,
  createMemo,
  createSignal,
  elementRef,
  h,
  omit,
  part,
} from "./part.ts";

export type {
  Basemap,
  MapArea,
  MapLabels,
  MapLine,
  MapPin,
  MapPosition,
  MapShape,
  Place,
} from "@risinghq/ui/map";

export type MapViewProps = Omit<
  MapOptions,
  "selected" | "onSelect" | "labels"
> &
  Omit<Attrs, keyof MapOptions | "children" | "ref"> & {
    /** The id of the pin or area whose popup is open. */
    selected?: string | null;
    defaultSelected?: string | null;
    onSelectedChange?: (id: string | null) => void;
    labels?: Partial<MapLabels>;
    /** The popup of a pin or area. Its label and detail by default. */
    children?: (item: MapPin | MapArea) => Child;
  };

const KEYS = [
  "label",
  "pins",
  "lines",
  "areas",
  "selected",
  "defaultSelected",
  "onSelectedChange",
  "position",
  "basemap",
  "gestures",
  "language",
  "labels",
  "onReady",
  "children",
] as const;

const tint = (color: string | undefined) =>
  color ? { "--map-color": color } : undefined;

const textOf = (spot: MapPin | MapArea) =>
  "text" in spot ? spot.text : undefined;

export const MapView = part<MapViewProps>(
  "MapView",
  {
    props: [
      "selected",
      "defaultSelected",
      "onSelectedChange",
      "labels",
      "areas",
      "pins",
      "label",
      "lines",
      "position",
      "basemap",
      "gestures",
      "language",
      "onReady",
    ],
    booleans: [],
  },
  (props, { slots }) => {
    const [root, setRoot] = createSignal<HTMLDivElement>();
    let controller: MapController | undefined;
    const popup = useId();
    const [own, setOwn] = createSignal<string | null>(
      (() => props.defaultSelected)() ?? null,
    );
    const open = () => (props.selected === undefined ? own() : props.selected);
    const words = createMemo(() => ({ ...MAP_LABELS, ...props.labels }));
    const spots = createMemo(() => [
      ...(props.areas ?? []).filter((area) => area.label !== undefined),
      ...(props.pins ?? []),
    ]);
    const item = createMemo(() => spots().find((spot) => spot.id === open()));

    const options = createMemo((): MapOptions => ({
      label: props.label,
      pins: props.pins,
      lines: props.lines,
      areas: props.areas,
      selected: open(),
      onSelect(id) {
        setOwn(id);
        props.onSelectedChange?.(id);
      },
      position: props.position,
      basemap: props.basemap,
      gestures: props.gestures,
      language: props.language,
      labels: words(),
      onReady: props.onReady,
    }));

    createEffect(options, (next) => controller?.update(next));
    createEffect(root, (element) => {
      if (!element) return;
      const mounted = mountMap(element, options());
      controller = mounted;
      return () => mounted.destroy();
    });

    return () =>
      h(
        "div",
        {
          "data-slot": "map",
          ...omit(props, ...KEYS),
          ref: elementRef(setRoot),
        },
        [
          h("div", { "data-slot": "map-canvas" }),
          h(
            "div",
            {
              "data-slot": "map-spots",
              role: "group",
              "aria-label": props.label,
            },
            [
              spots().map((spot) =>
                h(
                  "button",
                  {
                    key: spot.id,
                    type: "button",
                    "data-slot": "shape" in spot ? "map-area" : "map-pin",
                    "data-spot": spot.id,
                    "data-text": textOf(spot) ? "" : undefined,
                    "aria-label": spot.label,
                    "aria-expanded": spot.id === open() ? "true" : "false",
                    "aria-controls": spot.id === open() ? popup : undefined,
                    style: tint(spot.color),
                  },
                  [textOf(spot)],
                ),
              ),
            ],
          ),
          (item() ? [item()!] : []).map((shown) =>
            h(
              "div",
              {
                key: shown.id,
                id: popup,
                "data-slot": "map-popup",
                "data-over": "shape" in shown ? "area" : "pin",
                role: "dialog",
                "aria-label": shown.label,
                tabindex: -1,
              },
              [
                slots.default?.(shown) ?? [
                  h("p", { "data-slot": "map-popup-title" }, [shown.label]),
                  shown.detail
                    ? h("p", { "data-slot": "map-popup-detail" }, [
                        shown.detail,
                      ])
                    : null,
                ],
                h(
                  "button",
                  {
                    type: "button",
                    "data-slot": "map-popup-close",
                    "aria-label": words().close,
                  },
                  [h(Close)],
                ),
              ],
            ),
          ),
          h("div", { "data-slot": "map-tip", "aria-hidden": "true" }),
          h("div", { "data-slot": "map-tools" }, [
            h(
              "button",
              {
                type: "button",
                "data-slot": "map-tool",
                "aria-label": words().zoomIn,
                onClick: () => controller?.zoomIn(),
              },
              [h(Plus)],
            ),
            h(
              "button",
              {
                type: "button",
                "data-slot": "map-tool",
                "aria-label": words().zoomOut,
                onClick: () => controller?.zoomOut(),
              },
              [h(Minus)],
            ),
            h(
              "button",
              {
                type: "button",
                "data-slot": "map-tool",
                "aria-label": words().fit,
                onClick: () => controller?.fit(),
              },
              [h(Fit)],
            ),
          ]),
          h("p", { "data-slot": "map-failed" }, [words().failed]),
        ],
      );
  },
);
