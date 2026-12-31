// Draws the map and keeps the framework's elements on it. The adapter renders
// the pins, the popup and the tip; this module moves them with the map, so they
// stay ordinary elements that a server can render.

import type {
  ExpressionSpecification,
  GeoJSONSource,
  Map as MapLibreMap,
  StyleSpecification,
} from "maplibre-gl";

import { palette } from "../paint.ts";
import {
  areaFeatures,
  besidePlace,
  boundsOf,
  crossesDateLine,
  lineFeatures,
  middleOf,
  nearest,
  nearestBox,
  placesOf,
  turned,
  type Direction,
  type MapData,
  type MapPosition,
  type Place,
  type Spot,
} from "./geometry.ts";
import type { MapLabels } from "./labels.ts";

/** MapLibre style URLs. */
export type Basemap = { light: string; dark: string };

export type MapOptions = MapData & {
  /** Names the map for a screen reader. */
  label: string;
  selected: string | null;
  onSelect: (id: string | null) => void;
  /** Everything drawn, by default. The map moves when this changes. */
  position?: MapPosition;
  /** OpenFreeMap by default; false draws the data on a plain ground. */
  basemap?: Basemap | false;
  /** "shared" leaves a plain wheel and one finger to the page. */
  gestures?: "shared" | "free";
  /** The language of place names. The page's by default. */
  language?: string;
  labels: MapLabels;
  /**
   * Runs when the base map is drawn, and again when a theme change replaces it.
   * Add your own layers here.
   */
  onReady?: (map: MapLibreMap) => void;
};

export type MapController = {
  update(options: MapOptions): void;
  zoomIn(): void;
  zoomOut(): void;
  fit(): void;
  destroy(): void;
};

const OPEN_FREE_MAP: Basemap = {
  light: "https://tiles.openfreemap.org/styles/positron",
  dark: "https://tiles.openfreemap.org/styles/dark",
};

const AREAS = "rising-areas";
const LINES = "rising-lines";
const NEAR = "300px";
const MARGIN = 12;
const NARROW = 400;

const ARROWS: Record<string, Direction> = {
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowUp: "up",
  ArrowDown: "down",
};

const slot = (root: Element, name: string) =>
  root.querySelector<HTMLElement>(`[data-slot="${name}"]`);

const samePosition = (a?: MapPosition, b?: MapPosition) =>
  a === b || JSON.stringify(a) === JSON.stringify(b);

/** `root` holds a `map-canvas`, a `map-tip`, and a `data-spot` per place. */
export function mountMap(
  root: HTMLElement,
  initial: MapOptions,
): MapController {
  let options = initial;
  let map: MapLibreMap | undefined;
  let destroyed = false;
  let fitted = false;
  let dark = false;
  let plain = false;
  let focusPopup = false;
  let clicked: { id: string; place: Place } | undefined;
  let tipped: { text: string; place: Place } | undefined;
  let current: string | undefined;
  let places = new Map<string, Place>();

  const colors = palette(root, () => {
    if (!map) return;
    if (isDark() === dark || plain) draw();
    else loadStyle();
  });
  const color = (css: string) => {
    const [r, g, b, a] = colors.rgba(css);
    return `rgba(${Math.round(r * 255)},${Math.round(g * 255)},${Math.round(b * 255)},${a})`;
  };
  const isDark = () => {
    const [r, g, b] = colors.rgba("var(--surface)");
    return r * 0.3 + g * 0.6 + b * 0.1 < 0.5;
  };

  const spots = () => [...root.querySelectorAll<HTMLElement>("[data-spot]")];
  const spot = (id: string) => spots().find((el) => el.dataset.spot === id);

  function index() {
    places = new Map([
      ...(options.areas ?? []).map((area): [string, Place] => [
        area.id,
        middleOf(area),
      ]),
      ...(options.pins ?? []).map((pin): [string, Place] => [pin.id, pin]),
    ]);
  }

  const labelOf = (id: string) =>
    options.pins?.find((pin) => pin.id === id)?.label ??
    options.areas?.find((area) => area.id === id)?.label;

  /** The clicked point of an area, or the place itself. */
  const anchor = (id: string) =>
    clicked?.id === id ? clicked.place : places.get(id);

  /** Where a place is on the canvas: with repeated worlds, its nearest copy. */
  function project({ lng, lat }: Place): Spot {
    if (!map) return { x: 0, y: 0 };
    return map.project([
      map.getRenderWorldCopies() ? turned(lng, map.getCenter().lng) : lng,
      lat,
    ]);
  }

  function move(el: HTMLElement, { x, y }: Spot) {
    if (!map?.isMoving()) {
      x = Math.round(x);
      y = Math.round(y);
    }
    el.style.translate = `${x}px ${y}px`;
  }

  function put(el: HTMLElement | null, place: Place | undefined) {
    if (el && place) move(el, project(place));
  }

  function putPopup() {
    const el = slot(root, "map-popup");
    const place = options.selected === null ? null : anchor(options.selected);
    if (!el || !place) return;
    const tools = slot(root, "map-tools")?.offsetLeft || root.clientWidth;
    move(
      el,
      besidePlace(
        project(place),
        { width: el.offsetWidth, height: el.offsetHeight },
        {
          left: MARGIN,
          right: tools - MARGIN,
          top: MARGIN,
          bottom: root.clientHeight - MARGIN,
        },
        el.dataset.over === "area" ? 8 : 16,
      ),
    );
  }

  /** Moves every element to its place. */
  function follow() {
    if (!map) return;
    putPopup();
    for (const el of spots()) put(el, places.get(el.dataset.spot ?? ""));
    if (tipped) put(slot(root, "map-tip"), tipped.place);
  }

  /** One pin is in the tab order; arrows reach the rest. */
  function tabStop() {
    const all = spots();
    const stop =
      all.find((el) => el.dataset.spot === current) ??
      all.find((el) => el.dataset.spot === options.selected) ??
      all[0];
    for (const el of all) el.tabIndex = el === stop ? 0 : -1;
  }

  function tip(text?: string, at?: Place) {
    const el = slot(root, "map-tip");
    if (!el) return;
    tipped = text && at ? { text, place: at } : undefined;
    el.textContent = tipped?.text ?? "";
    el.toggleAttribute("data-open", tipped !== undefined);
    if (tipped) put(el, tipped.place);
  }

  function fit(animate = true) {
    if (!map || root.clientWidth === 0 || root.clientHeight === 0) return;
    const { position = placesOf(options) } = options;
    const duration = animate ? 400 : 0;
    const padding = Math.min(56, root.clientWidth / 6, root.clientHeight / 6);
    const bounds = Array.isArray(position) ? boundsOf(position) : undefined;
    // One world ends at the date line, so what lies across it needs a copy.
    map.setRenderWorldCopies(
      crossesDateLine(bounds) || crossesDateLine(boundsOf(placesOf(options))),
    );
    const tools = slot(root, "map-tools")?.offsetLeft || root.clientWidth;
    const right = Math.max(padding, root.clientWidth - tools + MARGIN);
    const camera = Array.isArray(position)
      ? bounds &&
        map.cameraForBounds(bounds, {
          padding: { top: padding, bottom: padding, left: padding, right },
          maxZoom: 15,
        })
      : { center: position, zoom: position.zoom };
    if (!camera) return;
    map.once("moveend", () => reveal(slot(root, "map-popup"), animate));
    map.easeTo({ ...camera, duration });
    fitted = true;
  }

  /** Pans until the popup, or a focused pin, is in sight. */
  function reveal(el: HTMLElement | null, animate = true) {
    if (!map || !el) return;
    const box = el.getBoundingClientRect();
    const frame = root.getBoundingClientRect();
    const over = (low: number, high: number, from: number, to: number) => {
      if (low < from + MARGIN) return low - from - MARGIN;
      if (high > to - MARGIN) return high - to + MARGIN;
      return 0;
    };
    const tools = slot(root, "map-tools")?.getBoundingClientRect();
    const right = tools?.width ? tools.left : frame.right;
    const x = over(box.left, box.right, frame.left, right);
    const y = over(box.top, box.bottom, frame.top, frame.bottom);
    if (x || y) map.panBy([x, y], { duration: animate ? 250 : 0 });
  }

  function select(id: string | null) {
    const popup = slot(root, "map-popup");
    if (id === null && options.selected !== null) {
      if (popup?.contains(document.activeElement)) {
        spot(options.selected)?.focus({ preventScroll: true });
      }
    }
    focusPopup = id !== null;
    if (id !== null) current = id;
    tip();
    if (id !== options.selected) options.onSelect(id);
  }

  function draw() {
    if (!map?.getSource(AREAS)) return;
    const { areas = [], lines = [], selected } = options;
    void map
      .getSource<GeoJSONSource>(AREAS)
      ?.setData(areaFeatures(areas, selected, color));
    void map
      .getSource<GeoJSONSource>(LINES)
      ?.setData(lineFeatures(lines, color));
    if (map.getLayer("rising-ground")) {
      map.setPaintProperty(
        "rising-ground",
        "background-color",
        color("var(--surface-sunken)"),
      );
    }
  }

  const plainStyle = (): StyleSpecification => ({
    version: 8,
    sources: {},
    layers: [
      {
        id: "rising-ground",
        type: "background",
        paint: { "background-color": color("var(--surface-sunken)") },
      },
    ],
  });

  function loadStyle() {
    dark = isDark();
    const basemap = options.basemap ?? OPEN_FREE_MAP;
    plain = basemap === false;
    map?.setStyle(
      basemap === false ? plainStyle() : dark ? basemap.dark : basemap.light,
      { diff: false },
    );
  }

  function translate(target: MapLibreMap) {
    const language = (
      options.language ??
      root.closest<HTMLElement>("[lang]")?.lang ??
      ""
    ).split("-")[0];
    if (!language) return;
    const name: ExpressionSpecification = [
      "coalesce",
      ["get", `name:${language}`],
      ["get", "name:latin"],
      ["get", "name"],
    ];
    for (const layer of target.getStyle().layers) {
      if (layer.type !== "symbol") continue;
      const field = JSON.stringify(layer.layout?.["text-field"] ?? "");
      if (field.includes("name_en") || field.includes("name:latin")) {
        target.setLayoutProperty(layer.id, "text-field", name);
      }
    }
  }

  function addLayers(target: MapLibreMap) {
    const empty = { type: "FeatureCollection" as const, features: [] };
    const under = target
      .getStyle()
      .layers.find((layer) => layer.type === "symbol")?.id;
    const tint: ExpressionSpecification = ["get", "color"];
    target.addSource(AREAS, { type: "geojson", data: empty });
    target.addSource(LINES, { type: "geojson", data: empty });
    target.addLayer(
      {
        id: AREAS,
        type: "fill",
        source: AREAS,
        paint: {
          "fill-color": tint,
          "fill-opacity": ["case", ["get", "selected"], 0.45, 0.22],
        },
      },
      under,
    );
    target.addLayer(
      {
        id: "rising-area-edges",
        type: "line",
        source: AREAS,
        paint: {
          "line-color": tint,
          "line-width": ["case", ["get", "selected"], 2.5, 1],
        },
      },
      under,
    );
    for (const dashed of [false, true]) {
      target.addLayer(
        {
          id: dashed ? "rising-lines-dashed" : LINES,
          type: "line",
          source: LINES,
          filter: ["==", ["get", "dashed"], dashed],
          layout: {
            "line-cap": dashed ? "butt" : "round",
            "line-join": "round",
          },
          paint: {
            "line-color": tint,
            "line-width": ["get", "width"],
            ...(dashed && { "line-dasharray": [2, 1.5] }),
          },
        },
        under,
      );
    }
  }

  const areaAt = (point: { x: number; y: number }): string | undefined => {
    if (!map?.getLayer(AREAS)) return;
    const hit = map
      .queryRenderedFeatures([point.x, point.y], { layers: [AREAS] })
      .find((feature) => feature.properties.selectable);
    return hit?.properties.id as string | undefined;
  };

  /**
   * A pin catches a pointer that lands just beside it. The map decides this, not
   * a larger button: pins stand close together, and a larger one would cover its
   * neighbour.
   */
  const pinAt = ({ clientX: x, clientY: y }: MouseEvent) => {
    const pins = spots().filter((el) => el.dataset.slot === "map-pin");
    const hit = nearestBox(
      pins.map((el) => el.getBoundingClientRect()),
      { x, y },
      matchMedia("(pointer: coarse)").matches ? 12 : 6,
    );
    return pins[hit]?.dataset.spot;
  };

  /** Opens a pin, or closes the open one. */
  function toggle(id: string) {
    clicked = undefined;
    select(id === options.selected ? null : id);
  }

  async function start() {
    const canvas = slot(root, "map-canvas");
    if (!canvas) return;
    const { createMapLibre } = await import("./library.ts");
    if (destroyed) return;
    const { labels } = options;
    map = createMapLibre({
      container: canvas,
      attributionControl: { compact: true },
      cooperativeGestures: options.gestures !== "free",
      dragRotate: false,
      pitchWithRotate: false,
      touchPitch: false,
      renderWorldCopies: false,
      locale: {
        "Map.Title": options.label,
        "CooperativeGesturesHandler.WindowsHelpText": labels.wheel,
        "CooperativeGesturesHandler.MacHelpText": labels.wheelMac,
        "CooperativeGesturesHandler.MobileHelpText": labels.touch,
      },
    });
    map.touchZoomRotate.disableRotation();
    map.keyboard.disableRotation();
    listen(map);
    fit(false);
    loadStyle();
    follow();
    tabStop();
  }

  /** Leaves the credits behind their button where open they would cover pins. */
  function closeCredits() {
    if (root.clientWidth >= NARROW) return;
    const open = root.querySelector(".maplibregl-compact-show");
    open?.querySelector<HTMLElement>(".maplibregl-ctrl-attrib-button")?.click();
  }

  function listen(target: MapLibreMap) {
    let styled = false;
    target.once("load", closeCredits);
    target.on("style.load", () => {
      styled = true;
      translate(target);
      addLayers(target);
      draw();
      root.dataset.status = "ready";
      options.onReady?.(target);
    });
    target.on("error", ({ error }) => {
      // A tile can fail and the map goes on; without its style there is no map.
      if (styled || plain) {
        console.warn(error);
        return;
      }
      plain = true;
      target.setStyle(plainStyle(), { diff: false });
    });
    target.on("move", follow);
    target.on("moveend", follow);
    target.on("resize", () => {
      if (!fitted) fit(false);
      follow();
    });
    target.on("click", (event) => {
      const pin = pinAt(event.originalEvent);
      if (pin !== undefined) {
        toggle(pin);
        return;
      }
      const id = areaAt(event.point);
      if (id !== undefined) {
        const { lng, lat } = event.lngLat;
        clicked = { id, place: { lng, lat } };
        if (id === options.selected) follow();
      }
      select(id ?? null);
    });
    target.on("mousemove", (event) => {
      const pin = pinAt(event.originalEvent);
      const id = pin ?? areaAt(event.point);
      target.getCanvas().style.cursor = id === undefined ? "" : "pointer";
      if (id === undefined || id === options.selected) tip();
      else tip(labelOf(id), pin ? places.get(pin) : event.lngLat);
    });
    target.on("mouseout", () => tip());
  }

  const spotOf = (event: Event) =>
    event.target instanceof Element
      ? event.target.closest<HTMLElement>("[data-spot]")
      : null;

  function onClick(event: MouseEvent) {
    const id = spotOf(event)?.dataset.spot;
    if (id !== undefined) {
      toggle(id);
    } else if (
      event.target instanceof Element &&
      event.target.closest('[data-slot="map-popup-close"]')
    ) {
      select(null);
    }
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape" && options.selected !== null) {
      event.stopPropagation();
      select(null);
      return;
    }
    const direction = ARROWS[event.key];
    const from = spotOf(event);
    if (!direction || !from || !map) return;
    event.preventDefault();
    const all = spots();
    const points = all.map((el) => {
      return project(places.get(el.dataset.spot ?? "") ?? { lng: 0, lat: 0 });
    });
    all[nearest(points, all.indexOf(from), direction)]?.focus({
      preventScroll: true,
    });
  }

  function onEnter(event: Event) {
    const el = spotOf(event);
    const id = el?.dataset.spot;
    if (!el || id === undefined) {
      if (event.type === "focusin") tip();
      return;
    }
    if (event.type === "focusin") {
      current = id;
      tabStop();
      if (el.matches(":focus-visible")) reveal(el);
    }
    if (id !== options.selected) tip(labelOf(id), places.get(id));
  }

  function onLeave(event: Event) {
    if (spotOf(event)) tip();
  }

  /** A pin covers the map, so its wheel goes to the map beneath. */
  function onWheel(event: WheelEvent) {
    if (!map || !spotOf(event)) return;
    const copy = new WheelEvent(event.type, event);
    if (!map.getCanvas().dispatchEvent(copy)) event.preventDefault();
  }

  const fail = (error: unknown) => {
    if (destroyed) return;
    console.error(error);
    root.dataset.status = "failed";
  };

  // The library is large, so it loads when the map is about to be seen.
  const seen = new IntersectionObserver(
    ([entry]) => {
      if (!entry?.isIntersecting) return;
      seen.disconnect();
      start().catch(fail);
    },
    { rootMargin: NEAR },
  );

  const stop = new AbortController();
  const { signal } = stop;
  root.addEventListener("click", onClick, { signal });
  root.addEventListener("keydown", onKeyDown, { signal });
  root.addEventListener("pointerover", onEnter, { signal });
  root.addEventListener("pointerout", onLeave, { signal });
  root.addEventListener("focusin", onEnter, { signal });
  root.addEventListener("focusout", onLeave, { signal });
  root.addEventListener("wheel", onWheel, { signal, passive: false });
  index();
  seen.observe(root);

  return {
    update(next) {
      const previous = options;
      options = next;
      index();
      if (!map) return;
      follow();
      tabStop();
      const moved = !samePosition(previous.position, next.position);
      if (
        previous.basemap !== next.basemap &&
        JSON.stringify(previous.basemap) !== JSON.stringify(next.basemap)
      ) {
        loadStyle();
      } else if (
        previous.areas !== next.areas ||
        previous.lines !== next.lines ||
        previous.selected !== next.selected
      ) {
        draw();
      }
      if (!fitted || moved) fit(fitted);
      if (next.selected !== null && next.selected !== previous.selected) {
        const popup = slot(root, "map-popup");
        reveal(popup);
        if (focusPopup) popup?.focus({ preventScroll: true });
        focusPopup = false;
      }
    },
    zoomIn: () => map?.zoomIn({ duration: 200 }),
    zoomOut: () => map?.zoomOut({ duration: 200 }),
    fit: () => fit(),
    destroy() {
      destroyed = true;
      seen.disconnect();
      stop.abort();
      colors.destroy();
      map?.remove();
      map = undefined;
    },
  };
}
