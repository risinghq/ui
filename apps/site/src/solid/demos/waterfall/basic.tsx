import { Waterfall, type Span } from "@risinghq/ui/solid/waterfall";

const spans: Span[] = [
  {
    value: "request",
    label: "GET /checkout",
    start: 0,
    duration: 480,
    children: [
      { value: "auth", label: "Session", start: 8, duration: 42 },
      {
        value: "cart",
        label: "Load cart",
        start: 54,
        duration: 210,
        children: [
          { value: "sql", label: "SELECT items", start: 60, duration: 96 },
          { value: "stock", label: "Stock service", start: 160, duration: 100 },
        ],
      },
      { value: "render", label: "Render", start: 270, duration: 190 },
    ],
  },
  { value: "log", label: "Write log", start: 484, duration: 36 },
];

export default function Basic() {
  return (
    <Waterfall
      label="Checkout trace"
      heading="Span"
      items={spans}
      defaultExpanded={["request", "cart"]}
      format={(ms) => `${ms} ms`}
    />
  );
}
