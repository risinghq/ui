import { Tabs } from "@risinghq/ui/solid/disclosure";

const photo = (name: string) => (
  <img
    src={`/photos/${name}.webp`}
    alt=""
    width="848"
    height="496"
    style={{
      display: "block",
      width: "100%",
      height: "auto",
      "aspect-ratio": "1",
      "object-fit": "cover",
      "border-radius": "var(--radius-lg)",
    }}
  />
);

const steps = [
  {
    value: "seed",
    label: "Sow the seeds",
    description: "Rake the soil and scatter a mix",
    get content() {
      return photo("meadow");
    },
  },
  {
    value: "water",
    label: "Water every morning",
    description: "A little, before the sun is high",
    get content() {
      return photo("lagoon");
    },
  },
  {
    value: "store",
    label: "Clean your tools",
    description: "Hang them dry in the shed",
    get content() {
      return photo("shed");
    },
  },
  {
    value: "pick",
    label: "Pick what is ripe",
    description: "Start with the low branches",
    get content() {
      return photo("harvest");
    },
  },
];

export default function Steps() {
  return (
    <Tabs
      variant="steps"
      label="A year in the garden"
      interval={3000}
      resume
      items={steps}
    />
  );
}
