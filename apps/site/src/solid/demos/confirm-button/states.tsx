import { ConfirmButton } from "@risinghq/ui/solid/confirm-button";
import { createSignal } from "solid-js";

import { cards } from "./cards.tsx";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Only one of the cards works. */
async function pay(card: string) {
  await wait(1500);
  if (card !== "home") throw new Error("The card was declined. Try Home.");
}

export default function States() {
  const [problem, setProblem] = createSignal("");

  return (
    <div class="ui-auto-grid" style={{ "--grid-min": "16rem", width: "100%" }}>
      <ConfirmButton
        align="start"
        label="Delete"
        choiceLabel="What to delete"
        options={[{ value: "drafts", label: "3 drafts, for good" }]}
        confirmLabel="Delete"
        busyLabel="Deleting"
        doneLabel="Deleted"
        action={() => wait(1200)}
      />
      <div class="ui-stack" style={{ "--stack-gap": "0.5rem" }}>
        <ConfirmButton
          align="start"
          label="Renew"
          choiceLabel="Pay with"
          options={cards()}
          confirmLabel="Pay"
          busyLabel="Paying"
          doneLabel="Renewed"
          failedLabel="Not paid"
          action={(card) => {
            setProblem("");
            return pay(card);
          }}
          onError={(error) => setProblem((error as Error).message)}
        />
        <p style={{ "min-height": "3em" }}>{problem()}</p>
      </div>
    </div>
  );
}
