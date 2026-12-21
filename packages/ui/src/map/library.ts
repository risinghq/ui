import "maplibre-gl/dist/maplibre-gl.css";
import { Map as MapLibreMap, setWorkerUrl, type MapOptions } from "maplibre-gl";

/**
 * MapLibre looks for its worker beside its own module, and a bundler moves that
 * module. The URL makes the bundler emit the worker and says where it is.
 */
export function createMapLibre(options: MapOptions): MapLibreMap {
  setWorkerUrl(
    new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).href,
  );
  return new MapLibreMap(options);
}
