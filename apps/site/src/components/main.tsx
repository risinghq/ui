import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";

import { DEMOS, Toasts } from "./demos.tsx";

// The docs plugin renders each demo into its slot at build time, so the page
// paints at its final height and React only attaches to the markup.
for (const slot of document.querySelectorAll<HTMLElement>("[data-demo]")) {
  const Demo = DEMOS[slot.dataset.demo ?? ""];
  if (!Demo) continue;
  hydrateRoot(
    slot,
    <StrictMode>
      <Demo />
    </StrictMode>,
  );
}

const toasts = document.body.appendChild(document.createElement("div"));
createRoot(toasts).render(
  <StrictMode>
    <Toasts />
  </StrictMode>,
);
