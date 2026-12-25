import { ConfirmButton } from "@risinghq/ui/solid/confirm-button";

import { cards } from "./cards.tsx";

const pay = () => new Promise((resolve) => setTimeout(resolve, 1800));

export default function Basic() {
  return (
    <div style={{ width: "100%", "text-align": "center" }}>
      <ConfirmButton
        label="Purchase"
        choiceLabel="Pay with"
        options={cards()}
        confirmLabel="Pay"
        busyLabel="Paying"
        doneLabel="Paid"
        action={pay}
      />
    </div>
  );
}
