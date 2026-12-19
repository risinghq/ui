import { createRoot } from "react-dom/client";

import { FadeCarousel } from "../../src/fade-carousel.tsx";

const slides = ["One", "Two", "Three"].map((label) => ({
  label,
  content: label,
}));

createRoot(document.querySelector("#root")!).render(
  <FadeCarousel label="Quotes" slides={slides} defaultPlaying interval={200} />,
);
