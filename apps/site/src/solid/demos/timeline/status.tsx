import { Timeline } from "@risinghq/ui/solid/timeline";

export default function Status() {
  return (
    <Timeline
      label="Order"
      orientation="horizontal"
      items={[
        { title: "Paid", when: "Mon 09:12", status: "complete" },
        { title: "Packed", when: "Mon 15:40", status: "complete" },
        { title: "On the way", when: "Now", status: "current" },
        { title: "Delivered", when: "Wed", status: "upcoming" },
      ]}
    />
  );
}
