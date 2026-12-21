export type Place = { lat: number; lng: number };

export type MapPin = Place & {
  id: string;
  label: string;
  detail?: string;
  /** A short text inside the pin, such as the number of a stop. */
  text?: string;
  /** Any CSS colour, theme variables included. */
  color?: string;
};

export type MapLine = {
  id: string;
  path: Place[];
  color?: string;
  /** In pixels. */
  width?: number;
  dashed?: boolean;
};

export type MapShape =
  | { type: "Polygon"; coordinates: number[][][] }
  | { type: "MultiPolygon"; coordinates: number[][][][] };

export type MapArea = {
  id: string;
  /** An area with a label can be selected. */
  label?: string;
  detail?: string;
  color?: string;
  /** The outline, or a GeoJSON geometry. */
  shape: Place[] | MapShape;
};

export type MapData = {
  pins?: MapPin[];
  lines?: MapLine[];
  areas?: MapArea[];
};

/** A centre and zoom, or the places that must be in sight. */
export type MapPosition = (Place & { zoom: number }) | Place[];

/** West, south, east, north. */
export type Bounds = [number, number, number, number];

const pair = ({ lng, lat }: Place) => [lng, lat];

/** The copy of a longitude within half a turn of another. */
export const turned = (lng: number, near: number) =>
  Math.abs(lng - near) <= 180
    ? lng
    : lng - 360 * Math.round((lng - near) / 360);

/** The path with each step taking the short way round, over the date line. */
const unwound = (path: Place[]): Place[] => {
  let near = path[0]?.lng ?? 0;
  return path.map(({ lat, lng }) => {
    near = turned(lng, near);
    return { lat, lng: near };
  });
};

const outline = (shape: Place[]) => {
  const path = unwound(shape);
  const ring = path.map(pair);
  const first = path[0];
  const last = path.at(-1);
  if (first && last && (first.lat !== last.lat || first.lng !== last.lng)) {
    ring.push(pair(first));
  }
  return ring;
};

const geometry = (shape: MapArea["shape"]): MapShape =>
  Array.isArray(shape)
    ? { type: "Polygon", coordinates: [outline(shape)] }
    : shape;

const corners = (shape: MapArea["shape"]): Place[] => {
  if (Array.isArray(shape)) return unwound(shape);
  const rings =
    shape.type === "Polygon" ? shape.coordinates : shape.coordinates.flat();
  return rings.flat().map(([lng = 0, lat = 0]) => ({ lat, lng }));
};

/** West and east. East passes 180 when that brings the places closer. */
function span(longitudes: number[]): [number, number] {
  let west = Infinity;
  let east = -Infinity;
  for (const lng of longitudes) {
    west = Math.min(west, lng);
    east = Math.max(east, lng);
  }
  if (east - west <= 180) return [west, east];
  const round = longitudes
    .map((lng) => ((((lng + 180) % 360) + 360) % 360) - 180)
    .sort((a, b) => a - b);
  for (const [index, lng] of round.entries()) {
    const next = round[index + 1];
    if (next !== undefined && next - lng >= 180) return [next, lng + 360];
  }
  return [west, east];
}

export function boundsOf(places: Iterable<Place>): Bounds | undefined {
  const longitudes: number[] = [];
  let south = Infinity;
  let north = -Infinity;
  for (const { lng, lat } of places) {
    longitudes.push(lng);
    south = Math.min(south, lat);
    north = Math.max(north, lat);
  }
  if (longitudes.length === 0) return undefined;
  const [west, east] = span(longitudes);
  return [west, south, east, north];
}

export const crossesDateLine = (bounds?: Bounds) =>
  bounds !== undefined && (bounds[0] < -180 || bounds[2] > 180);

/** Every place the data draws. */
export const placesOf = ({
  pins = [],
  lines = [],
  areas = [],
}: MapData): Place[] => [
  ...pins,
  ...lines.flatMap((line) => unwound(line.path)),
  ...areas.flatMap((area) => corners(area.shape)),
];

/** The middle of an area, where its popup points. */
export function middleOf(area: MapArea): Place {
  const [west, south, east, north] = boundsOf(corners(area.shape)) ?? [
    0, 0, 0, 0,
  ];
  return { lat: (south + north) / 2, lng: (west + east) / 2 };
}

const ACCENT = "var(--accent)";

const collection = <Feature>(features: Feature[]) => ({
  type: "FeatureCollection" as const,
  features,
});

export const lineFeatures = (
  lines: MapLine[],
  color: (css: string) => string,
) =>
  collection(
    lines
      .filter((line) => line.path.length > 1)
      .map((line) => ({
        type: "Feature" as const,
        geometry: {
          type: "LineString" as const,
          coordinates: unwound(line.path).map(pair),
        },
        properties: {
          id: line.id,
          color: color(line.color ?? ACCENT),
          width: line.width ?? 3,
          dashed: line.dashed === true,
        },
      })),
  );

export const areaFeatures = (
  areas: MapArea[],
  selected: string | null,
  color: (css: string) => string,
) =>
  collection(
    areas.map((area) => ({
      type: "Feature" as const,
      geometry: geometry(area.shape),
      properties: {
        id: area.id,
        color: color(area.color ?? ACCENT),
        selected: area.id === selected,
        selectable: area.label !== undefined,
      },
    })),
  );

export type Direction = "left" | "right" | "up" | "down";
export type Spot = { x: number; y: number };

export type Box = { left: number; right: number; top: number; bottom: number };

const clamp = (value: number, low: number, high: number) =>
  Math.max(low, Math.min(value, high));

/**
 * The left and top of a popup beside a place. It stands above, or below when
 * only that side has room, and slides sideways to stay in the frame. A place
 * that leaves the frame takes its popup along.
 */
export function besidePlace(
  at: Spot,
  size: { width: number; height: number },
  frame: Box,
  gap: number,
): Spot {
  const above = at.y - gap - size.height;
  const below = at.y + gap;
  const roomAbove = above - frame.top;
  const roomBelow = frame.bottom - below - size.height;
  return {
    x: clamp(
      clamp(
        at.x - size.width / 2,
        frame.left,
        Math.max(frame.left, frame.right - size.width),
      ),
      at.x - size.width,
      at.x,
    ),
    y: roomAbove >= 0 || roomAbove >= roomBelow ? above : below,
  };
}

/** The index of the box nearest a point, within `margin` of it; -1 with none. */
export function nearestBox(boxes: Box[], { x, y }: Spot, margin: number) {
  let best = -1;
  let least = margin;
  for (const [index, box] of boxes.entries()) {
    const distance = Math.hypot(
      Math.max(box.left - x, 0, x - box.right),
      Math.max(box.top - y, 0, y - box.bottom),
    );
    if (distance <= least) {
      best = index;
      least = distance;
    }
  }
  return best;
}

/** The index of the nearest spot in a direction; -1 with none there. */
export function nearest(
  spots: Spot[],
  from: number,
  direction: Direction,
): number {
  const origin = spots[from];
  let best = -1;
  let least = Infinity;
  if (!origin) return best;
  for (const [index, spot] of spots.entries()) {
    const dx = spot.x - origin.x;
    const dy = spot.y - origin.y;
    const ahead = { left: -dx, right: dx, up: -dy, down: dy }[direction];
    const aside = Math.abs(
      direction === "left" || direction === "right" ? dy : dx,
    );
    // A spot more aside than ahead belongs to another arrow, so it comes last.
    const cost = (aside > ahead ? 1e6 : 0) + ahead + aside * 2;
    if (index !== from && ahead > 0 && cost < least) {
      best = index;
      least = cost;
    }
  }
  return best;
}
