import { Timeline } from "@risinghq/ui/solid/timeline";

export default function Basic() {
  return (
    <Timeline
      label="Apollo 11"
      items={[
        {
          title: "Launch",
          date: "1969-07-16",
          description: "A Saturn V leaves Kennedy Space Center.",
        },
        {
          title: "Landing",
          date: "1969-07-20",
          description: "Eagle touches down in the Sea of Tranquility.",
        },
        {
          title: "Splashdown",
          date: "1969-07-24",
          description: "Columbia comes down in the Pacific.",
        },
      ]}
    />
  );
}
