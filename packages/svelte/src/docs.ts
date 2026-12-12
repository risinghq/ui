// A documentation site: a header with search and the reader's look, a sidebar
// of page groups, a page with its pager and contents, and the blocks between
// its prose: link cards, code, examples, demos and swatches. DocsHeader is the
// one part that needs the browser: hydrate it, and render the rest static
// inside an AppShell.

import "@risinghq/ui/theme/components.css";
import "@risinghq/ui/theme/docs.css";

export { default as CodeBlock } from "./docs/CodeBlock.svelte";
export { default as CopyButton } from "./docs/CopyButton.svelte";
export { default as Demo } from "./docs/Demo.svelte";
export { default as DocsHeader } from "./docs/DocsHeader.svelte";
export { default as DocsPage } from "./docs/DocsPage.svelte";
export { default as DocsSidebar } from "./docs/DocsSidebar.svelte";
export { default as Example } from "./docs/Example.svelte";
export { default as LinkCards } from "./docs/LinkCards.svelte";
export { default as Playground } from "./docs/Playground.svelte";
export { default as Swatches } from "./docs/Swatches.svelte";
export type {
  DocsGroup,
  DocsHeading,
  DocsLink,
  LinkCard,
} from "./docs/types.ts";
