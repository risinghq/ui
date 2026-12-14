import { Accordion } from "@risinghq/ui/solid/disclosure";

export default function Basic() {
  return (
    <Accordion
      defaultValue={["shipping"]}
      items={[
        {
          value: "shipping",
          title: "How long does shipping take?",
          content: "Two to five working days.",
        },
        {
          value: "returns",
          title: "Can I return an order?",
          content: "Within 30 days, unused.",
        },
        {
          value: "gift",
          title: "Can I send it as a gift?",
          content: "Add a note at checkout and we leave out the receipt.",
        },
      ]}
    />
  );
}
