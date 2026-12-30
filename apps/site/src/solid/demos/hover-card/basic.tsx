import { HoverCard } from "@risinghq/ui/solid/hover-card";

export default function Basic() {
  return (
    <p>
      Written by{" "}
      <HoverCard trigger="@ada" href="#people">
        <strong>Ada Lovelace</strong>
        <p>Wrote the first published program, for the Analytical Engine.</p>
      </HoverCard>
      , reviewed by the team.
    </p>
  );
}
