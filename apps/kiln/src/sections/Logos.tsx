import { Icon } from "@risinghq/ui/solid/icon";
import { Marquee } from "@risinghq/ui/solid/motifs";
import { For } from "solid-js";

import { customers } from "../data/home.ts";

/** Customer marks that slide past a fixed label. */
export function Logos() {
  return (
    <div class="logos">
      <p>
        Trusted by <strong>4,000 teams</strong> that build agents
      </p>
      <Marquee label="Customers" pauseOnHover>
        <For each={customers}>
          {(customer) => (
            <span class="logo">
              <Icon icon={customer.icon} />
              {customer.name}
            </span>
          )}
        </For>
      </Marquee>
    </div>
  );
}
