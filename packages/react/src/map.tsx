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
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from "react";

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
  Omit<ComponentProps<"div">, keyof MapOptions | "children"> & {
    /** The id of the pin or area whose popup is open. */
    selected?: string | null;
    defaultSelected?: string | null;
    onSelectedChange?: (id: string | null) => void;
    labels?: Partial<MapLabels>;
    /** The popup of a pin or area. Its label and detail by default. */
    children?: (item: MapPin | MapArea) => ReactNode;
  };

const tint = (color: string | undefined) =>
  color ? ({ "--map-color": color } as CSSProperties) : undefined;

export function MapView({
  label,
  pins,
  lines,
  areas,
  selected,
  defaultSelected = null,
  onSelectedChange,
  position,
  basemap,
  gestures,
  language,
  labels,
  onReady,
  children,
  ...rest
}: MapViewProps) {
  const root = useRef<HTMLDivElement>(null);
  const controller = useRef<MapController>(null);
  const popup = useId();
  const [own, setOwn] = useState(defaultSelected);
  const open = selected === undefined ? own : selected;
  const words = useMemo(() => ({ ...MAP_LABELS, ...labels }), [labels]);
  const spots = [
    ...(areas ?? []).filter((area) => area.label !== undefined),
    ...(pins ?? []),
  ];
  const item = spots.find((spot) => spot.id === open);

  const options: MapOptions = {
    label,
    pins,
    lines,
    areas,
    selected: open,
    onSelect(id) {
      setOwn(id);
      onSelectedChange?.(id);
    },
    position,
    basemap,
    gestures,
    language,
    labels: words,
    onReady,
  };
  const latest = useRef(options);

  useEffect(() => {
    latest.current = options;
    controller.current?.update(options);
  });
  useEffect(() => {
    if (!root.current) return;
    const mounted = mountMap(root.current, latest.current);
    controller.current = mounted;
    return () => {
      mounted.destroy();
      controller.current = null;
    };
  }, []);

  return (
    <div data-slot="map" {...rest} ref={root}>
      <div data-slot="map-canvas" />
      <div data-slot="map-spots" role="group" aria-label={label}>
        {spots.map((spot) => (
          <button
            key={spot.id}
            type="button"
            data-slot={"shape" in spot ? "map-area" : "map-pin"}
            data-spot={spot.id}
            data-text={"text" in spot && spot.text ? "" : undefined}
            aria-label={spot.label}
            aria-expanded={spot.id === open}
            aria-controls={spot.id === open ? popup : undefined}
            style={tint(spot.color)}
          >
            {"text" in spot && spot.text}
          </button>
        ))}
      </div>
      {item && (
        <div
          key={item.id}
          id={popup}
          data-slot="map-popup"
          data-over={"shape" in item ? "area" : "pin"}
          role="dialog"
          aria-label={item.label}
          tabIndex={-1}
        >
          {children ? (
            children(item)
          ) : (
            <>
              <p data-slot="map-popup-title">{item.label}</p>
              {item.detail && <p data-slot="map-popup-detail">{item.detail}</p>}
            </>
          )}
          <button
            type="button"
            data-slot="map-popup-close"
            aria-label={words.close}
          >
            <Close />
          </button>
        </div>
      )}
      <div data-slot="map-tip" aria-hidden="true" />
      <div data-slot="map-tools">
        <button
          type="button"
          data-slot="map-tool"
          aria-label={words.zoomIn}
          onClick={() => controller.current?.zoomIn()}
        >
          <Plus />
        </button>
        <button
          type="button"
          data-slot="map-tool"
          aria-label={words.zoomOut}
          onClick={() => controller.current?.zoomOut()}
        >
          <Minus />
        </button>
        <button
          type="button"
          data-slot="map-tool"
          aria-label={words.fit}
          onClick={() => controller.current?.fit()}
        >
          <Fit />
        </button>
      </div>
      <p data-slot="map-failed">{words.failed}</p>
    </div>
  );
}
