import { SPANISH } from "@risinghq/ui/words/es";
import { renderToString } from "@solidjs/web";
import { expect, test } from "vitest";

import { Pagination } from "../src/pagination.tsx";
import { WordsProvider } from "../src/words.tsx";

test("a part says the nearest provider's words, and the outer one's for the rest", () => {
  const html = renderToString(() => (
    <WordsProvider words={SPANISH}>
      <WordsProvider words={{ nextPage: "Más" }}>
        <Pagination pageCount={3} />
      </WordsProvider>
    </WordsProvider>
  ));

  expect(html).toContain('aria-label="Más"');
  expect(html).toContain(`aria-label="${SPANISH.previousPage}"`);
});

test("a label given to the part wins", () => {
  const html = renderToString(() => (
    <WordsProvider words={SPANISH}>
      <Pagination pageCount={3} label="Facturas" />
    </WordsProvider>
  ));

  expect(html).toContain('aria-label="Facturas"');
  expect(html).not.toContain(`aria-label="${SPANISH.pages}"`);
});
