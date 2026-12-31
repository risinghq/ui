import { Avatar, Person } from "@risinghq/ui/solid/avatar";
import { Toolbar } from "@risinghq/ui/solid/layout";
import { For } from "solid-js";

const PEOPLE = ["Ada Lovelace", "Grace Hopper", "Alan Turing", "Mary Kenneth"];

export default function Basic() {
  return (
    <Toolbar>
      <For each={PEOPLE}>{(name) => <Avatar name={name} />}</For>
      <Avatar name="Acme" shape="square" />
      <Avatar name="Ada Lovelace" size="lg" />
      <Person name="Grace Hopper" />
    </Toolbar>
  );
}
