import { render } from "@solidjs/web";

import { FadeCarousel } from "../../src/fade-carousel.tsx";

const slides = ["One", "Two", "Three"].map((label) => ({
  label,
  content: label,
}));

render(
  () => (
    <FadeCarousel
      label="Quotes"
      slides={slides}
      defaultPlaying
      interval={200}
    />
  ),
  document.querySelector("#root")!,
);
