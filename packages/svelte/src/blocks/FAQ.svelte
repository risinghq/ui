<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/blocks.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A heading beside an accordion of questions; stacked when narrow.
-->
<script lang="ts">
  import { Accordion } from "../disclosure.ts";
  import { SectionHeader } from "../layout.ts";
  import { omit, createMemo } from "../part.ts";
  import type { FAQProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/layout.css";
  import "@risinghq/ui/theme/blocks.css";
  import "@risinghq/ui/theme/elements.css";
  import "@risinghq/ui/theme/table.css";

  const props: FAQProps = $props();

  const rest = omit(props, "class", "title", "description", "items");
  const items = createMemo(() =>
    props.items.map((item, i) => ({
      value: `q${i}`,
      title: item.question,
      content: item.answer,
    })),
  );
</script>

<section {...omit(rest, "children")} data-slot="faq" class={props.class}>
  <div class="ui-page">
    <SectionHeader title={props.title} description={props.description}
    ></SectionHeader><Accordion items={items()}></Accordion>
  </div>
</section>
