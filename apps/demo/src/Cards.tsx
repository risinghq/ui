import {
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselRoot,
  CarouselViewport,
} from "@risinghq/ui/solid/carousel";
import { Copy, Heading, Lead } from "@risinghq/ui/solid/section";
import { For } from "solid-js";

import { type Ground, solutions } from "./data/solutions.ts";

import "./cards.css";

const grounds: Ground[] = ["mint", "ink", "clay", "lemon", "pine"];

/** What a solution does, as a row of cards the reader moves through. */
export function Cards(props: { slug: string; title: string; lead: string }) {
  const cards = () => solutions.find((s) => s.slug === props.slug)?.cards ?? [];
  return (
    <CarouselRoot aria-label={props.title} class="cards">
      <div class="cards-head">
        <Copy>
          <Heading>{props.title}</Heading>
          <Lead>{props.lead}</Lead>
        </Copy>
        <div class="cards-arrows">
          <CarouselPrevious aria-label="Previous card" />
          <CarouselNext aria-label="Next card" />
        </div>
      </div>
      <CarouselViewport>
        <CarouselContent>
          <For each={cards()}>
            {(card, i) => (
              <CarouselItem>
                <div
                  class="cards-scene cut"
                  data-ground={grounds[i() % grounds.length]}
                >
                  <div class="frame">
                    <span class="tag mark">{card.field}</span>
                    <strong>{card.value}</strong>
                  </div>
                </div>
                <h3>{card.title}</h3>
                <p>{card.text}</p>
              </CarouselItem>
            )}
          </For>
        </CarouselContent>
      </CarouselViewport>
    </CarouselRoot>
  );
}
