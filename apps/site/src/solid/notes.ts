import type { WalkthroughNote } from "@risinghq/ui/solid/walkthrough";

/** How a walkthrough step is done in After Effects. */
export const ae = (text: WalkthroughNote["text"]): WalkthroughNote => ({
  label: "After Effects",
  text,
});

/** How a walkthrough step is done on the web. */
export const web = (text: WalkthroughNote["text"]): WalkthroughNote => ({
  label: "Web",
  text,
  accent: true,
});
