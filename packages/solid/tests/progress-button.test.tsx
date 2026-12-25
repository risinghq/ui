import { renderToString } from "@solidjs/web";
import { expect, test } from "vitest";

import { ProgressButton } from "../src/progress-button.tsx";

test("is one button, named by its label, before any script runs", () => {
  const html = renderToString(() => (
    <ProgressButton
      label="Update"
      busyLabel="Updating"
      action={() => Promise.resolve()}
      disabled
    />
  ));
  expect(html).toMatch(/<button [^>]*disabled[^>]*><span[^>]*>Update<\/span>/);
  expect(html).toMatch(/progress-button-text"[^>]*aria-hidden="true"/);
  expect(html).toMatch(/progress-button-shape"[^>]*aria-hidden="true"/);
  expect(html).toMatch(/role="status"/);
});
