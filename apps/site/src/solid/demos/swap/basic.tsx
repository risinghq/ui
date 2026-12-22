import { Toggle } from "@risinghq/ui/solid/choice";
import { Burst, Swap, SwapItem } from "@risinghq/ui/solid/feedback";
import { NumberRoll } from "@risinghq/ui/solid/motifs";
import { createSignal } from "solid-js";

const heart =
  "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z";

export default function Basic() {
  const [liked, setLiked] = createSignal(false);

  return (
    <Toggle pressed={liked()} onPressedChange={setLiked}>
      <span data-slot="visually-hidden">Like</span>
      <Burst when={liked()}>
        <Swap value={liked() ? "on" : "off"}>
          <SwapItem value="off">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path
                d={heart}
                fill="none"
                stroke="currentcolor"
                stroke-width="2"
              />
            </svg>
          </SwapItem>
          <SwapItem value="on">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d={heart} fill="var(--danger)" />
            </svg>
          </SwapItem>
        </Swap>
      </Burst>
      <NumberRoll value={liked() ? 129 : 128} />
    </Toggle>
  );
}
