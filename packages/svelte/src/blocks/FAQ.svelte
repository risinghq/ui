<!-- A heading beside an accordion of questions; stacked when narrow. -->
<script lang="ts" module>
  import type { Block, Question } from "./types.ts";

  export type FAQProps = Omit<Block, "children"> & { items: Question[] };
</script>

<script lang="ts">
  import Accordion from "../disclosure/Accordion.svelte";
  import SectionHeader from "../layout/SectionHeader.svelte";

  let { class: cls, title, description, items, ...rest }: FAQProps = $props();
</script>

<section {...rest} class={["faq", cls]}>
  <div class="page">
    <SectionHeader {title} {description} />
    <Accordion
      items={items.map((item, i) => ({ value: `q${i}`, title: item.question, content: item.answer }))}
    />
  </div>
</section>
