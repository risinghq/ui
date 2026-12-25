import { CardFan } from "@risinghq/ui/solid/card-fan";

const photo = (name: string) => () => (
  <img src={`/photos/${name}.webp`} alt="" width="848" height="496" />
);

const albums = [
  { label: "Meadow", content: photo("meadow") },
  { label: "Lagoon", content: photo("lagoon") },
  { label: "Shed", content: photo("shed") },
  { label: "Harvest", content: photo("harvest") },
  { label: "Dunes", content: photo("dunes") },
];

export default function Basic() {
  return <CardFan label="Photos" cards={albums} />;
}
