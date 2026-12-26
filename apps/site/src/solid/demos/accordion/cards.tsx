import { Accordion } from "@risinghq/ui/solid/disclosure";

import { questions } from "./items.tsx";

export default function Cards() {
  return (
    <div style={{ width: "min(100%, 22rem)", "margin-inline": "auto" }}>
      <Accordion
        variant="cards"
        defaultValue={["returns"]}
        items={questions()}
      />
    </div>
  );
}
