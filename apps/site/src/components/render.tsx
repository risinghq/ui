import { StrictMode } from "react";
import { renderToString } from "react-dom/server";

import { DEMOS } from "./demos.tsx";

// The markup main.tsx hydrates: the same tree, rendered on the server.
export function renderDemo(slug: string): string {
  const Demo = DEMOS[slug];
  if (!Demo) throw new Error(`no demo named "${slug}"`);
  return renderToString(
    <StrictMode>
      <Demo />
    </StrictMode>,
  );
}
