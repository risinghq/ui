import { Avatar } from "@risinghq/ui/solid/avatar";
import { Collapsible } from "@risinghq/ui/solid/disclosure";
import { Demo } from "@risinghq/ui/solid/docs";
import { Toolbar } from "@risinghq/ui/solid/layout";
import { HoverCard } from "@risinghq/ui/solid/overlay";
import { For } from "solid-js";

const PEOPLE = ["Ada Lovelace", "Grace Hopper", "Alan Turing", "Mary Kenneth"];

export function People() {
  return (
    <Demo title="Avatar, hover card and collapsible">
      <Toolbar>
        <For each={PEOPLE}>{(name) => <Avatar name={name} />}</For>
        <HoverCard trigger="@ada" href="#people">
          <strong>Ada Lovelace</strong>
          <p>Wrote the first published program, for the Analytical Engine.</p>
        </HoverCard>
      </Toolbar>
      <Collapsible title="Order 4189: 3 items">
        Linen shirt, canvas tote and wool socks.
      </Collapsible>
    </Demo>
  );
}
