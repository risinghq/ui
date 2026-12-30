// Written by scripts/svelte-from-solid.ts from packages/solid/src/map.tsx. Change that file and run `bun run svelte`.

export { default as MapView } from "./map/MapView.svelte";
export { type MapViewProps } from "./map/shared.ts";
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
