import { MapView } from "@risinghq/ui/solid/map";

const museums = [
  {
    id: "met",
    label: "The Met",
    detail: "1000 Fifth Avenue",
    lat: 40.7794,
    lng: -73.9632,
  },
  {
    id: "guggenheim",
    label: "Guggenheim Museum",
    detail: "1071 Fifth Avenue",
    lat: 40.783,
    lng: -73.959,
  },
  {
    id: "amnh",
    label: "American Museum of Natural History",
    detail: "200 Central Park West",
    lat: 40.7813,
    lng: -73.974,
  },
  {
    id: "moma",
    label: "MoMA",
    detail: "11 West 53rd Street",
    lat: 40.7614,
    lng: -73.9776,
  },
  {
    id: "whitney",
    label: "Whitney Museum",
    detail: "99 Gansevoort Street",
    lat: 40.7396,
    lng: -74.0089,
  },
];

export default function Museums() {
  return (
    <MapView
      label="Museums in Manhattan"
      pins={museums}
      defaultSelected="met"
    />
  );
}
