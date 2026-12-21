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

import "@risinghq/ui/theme/components.css";
import "@risinghq/ui/theme/map.css";
import type { ComponentProps, JSX } from "@solidjs/web";
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  createUniqueId,
  omit,
  untrack,
  type Accessor,
} from "solid-js";

import { Close, Fit, Minus, Plus } from "./icons.tsx";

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
  Omit<ComponentProps<"div">, keyof MapOptions | "children" | "ref"> & {
    /** The id of the pin or area whose popup is open. */
    selected?: string | null;
    defaultSelected?: string | null;
    onSelectedChange?: (id: string | null) => void;
    labels?: Partial<MapLabels>;
    /** The popup of a pin or area. Its label and detail by default. */
    children?: (item: Accessor<MapPin | MapArea>) => JSX.Element;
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

export function MapView(props: MapViewProps) {
  const [root, setRoot] = createSignal<HTMLDivElement>();
  let controller: MapController | undefined;
  const popup = createUniqueId();
  const [own, setOwn] = createSignal<string | null>(
    untrack(() => props.defaultSelected) ?? null,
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
    const mounted = mountMap(element, untrack(options));
    controller = mounted;
    return () => mounted.destroy();
  });

  return (
    <div data-slot="map" {...omit(props, ...KEYS)} ref={setRoot}>
      <div data-slot="map-canvas" />
      <div data-slot="map-spots" role="group" aria-label={props.label}>
        <For each={spots()} keyed={(spot) => spot.id}>
          {(spot) => (
            <button
              type="button"
              data-slot={"shape" in spot() ? "map-area" : "map-pin"}
              data-spot={spot().id}
              data-text={textOf(spot()) ? "" : undefined}
              aria-label={spot().label}
              aria-expanded={spot().id === open() ? "true" : "false"}
              aria-controls={spot().id === open() ? popup : undefined}
              style={tint(spot().color)}
            >
              {textOf(spot())}
            </button>
          )}
        </For>
      </div>
      <For each={item() ? [item()!] : []} keyed={(shown) => shown.id}>
        {(shown) => (
          <div
            id={popup}
            data-slot="map-popup"
            data-over={"shape" in shown() ? "area" : "pin"}
            role="dialog"
            aria-label={shown().label}
            tabindex={-1}
          >
            {props.children?.(shown) ?? (
              <>
                <p data-slot="map-popup-title">{shown().label}</p>
                <Show when={shown().detail}>
                  <p data-slot="map-popup-detail">{shown().detail}</p>
                </Show>
              </>
            )}
            <button
              type="button"
              data-slot="map-popup-close"
              aria-label={words().close}
            >
              <Close />
            </button>
          </div>
        )}
      </For>
      <div data-slot="map-tip" aria-hidden="true" />
      <div data-slot="map-tools">
        <button
          type="button"
          data-slot="map-tool"
          aria-label={words().zoomIn}
          onClick={() => controller?.zoomIn()}
        >
          <Plus />
        </button>
        <button
          type="button"
          data-slot="map-tool"
          aria-label={words().zoomOut}
          onClick={() => controller?.zoomOut()}
        >
          <Minus />
        </button>
        <button
          type="button"
          data-slot="map-tool"
          aria-label={words().fit}
          onClick={() => controller?.fit()}
        >
          <Fit />
        </button>
      </div>
      <p data-slot="map-failed">{words().failed}</p>
    </div>
  );
}
