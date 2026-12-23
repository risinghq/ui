import "@risinghq/ui/theme/components.css";
import { render } from "@solidjs/web";
import { For } from "solid-js";

import {
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselRoot,
  CarouselViewport,
} from "../../src/carousel.tsx";

render(
  () => (
    <CarouselRoot data-bleed aria-label="Windows">
      <CarouselViewport>
        <CarouselContent>
          <For each={["One", "Two", "Three", "Four"]}>
            {(label) => <CarouselItem>{label}</CarouselItem>}
          </For>
        </CarouselContent>
      </CarouselViewport>
      <CarouselNext aria-label="Next slide" />
    </CarouselRoot>
  ),
  document.querySelector("#root")!,
);
