import { MapView } from "@risinghq/ui/solid/map";

const stops = [
  { label: "Plaza San Martín", lat: -12.0517, lng: -77.0346 },
  { label: "Plaza Mayor", lat: -12.0459, lng: -77.0305 },
  { label: "San Francisco", lat: -12.0454, lng: -77.0273 },
  { label: "Plaza Bolívar", lat: -12.0481, lng: -77.0254 },
].map((stop, index) => ({ ...stop, id: stop.label, text: `${index + 1}` }));

export default function Walk() {
  return (
    <MapView
      label="A walk through the centre of Lima"
      language="es"
      pins={stops}
      lines={[{ id: "walk", path: stops, dashed: true }]}
    />
  );
}
