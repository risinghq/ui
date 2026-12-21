import { MapView, type Place } from "@risinghq/ui/solid/map";

const outline = (...points: [lat: number, lng: number][]): Place[] =>
  points.map(([lat, lng]) => ({ lat, lng }));

const states = [
  {
    id: "co",
    label: "Colorado",
    detail: "5,773,714 people in 2020",
    color: "var(--accent)",
    shape: outline([37, -109.05], [41, -109.05], [41, -102.05], [37, -102.05]),
  },
  {
    id: "ut",
    label: "Utah",
    detail: "3,271,616 people in 2020",
    color: "var(--success)",
    shape: outline(
      [37, -114.05],
      [42, -114.05],
      [42, -111.05],
      [41, -111.05],
      [41, -109.05],
      [37, -109.05],
    ),
  },
  {
    id: "wy",
    label: "Wyoming",
    detail: "576,851 people in 2020",
    color: "var(--warning)",
    shape: outline([41, -111.05], [45, -111.05], [45, -104.05], [41, -104.05]),
  },
];

export default function States() {
  return <MapView label="Population of three states" areas={states} />;
}
