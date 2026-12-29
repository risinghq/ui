import { HoverPreview } from "@risinghq/ui/solid/hover-preview";

const PLACES = [
  ["dunes", "Dunes"],
  ["harvest", "Harvest"],
  ["lagoon", "Lagoon"],
  ["meadow", "Meadow"],
  ["shed", "Shed"],
] as const;

export default function Basic() {
  return (
    <div style={{ "max-inline-size": "20rem", "padding-block-start": "4rem" }}>
      <HoverPreview
        label="Places"
        items={PLACES.map(([value, label]) => ({
          value,
          label,
          preview: () => <img src={`/photos/${value}.webp`} alt="" />,
        }))}
      />
    </div>
  );
}
