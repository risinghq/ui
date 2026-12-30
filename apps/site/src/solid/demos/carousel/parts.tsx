import {
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselRoot,
  CarouselViewport,
} from "@risinghq/ui/solid/carousel";
import { For } from "solid-js";

const QUOTES = [
  ["We close the month in a day.", "Ana, finance lead"],
  ["Support answers before lunch.", "Luis, store owner"],
  ["The audit took one export.", "Mei, controller"],
] as const;

export default function Parts() {
  return (
    <CarouselRoot aria-label="Customers" loop>
      <CarouselViewport>
        <CarouselContent>
          <For each={QUOTES}>
            {([quote, author]) => (
              <CarouselItem>
                <blockquote>{quote}</blockquote>
                <p>{author}</p>
              </CarouselItem>
            )}
          </For>
        </CarouselContent>
      </CarouselViewport>
      <div class="ui-cluster">
        <CarouselPrevious aria-label="Previous customer" />
        <CarouselNext aria-label="Next customer" />
      </div>
    </CarouselRoot>
  );
}
