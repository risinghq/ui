<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/docs.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import Pager from "./Pager.svelte";
  import type { DocsPageProps } from "./shared.ts";
  import Toc from "./Toc.svelte";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/checkbox.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/input.css";
  import "@risinghq/ui/theme/tabs.css";
  import "@risinghq/ui/theme/elements.css";
  import "@risinghq/ui/theme/docs.css";

  const props: DocsPageProps = $props();

  const headings = () => props.headings ?? [];
</script>

<div class="ui-doc-page">
  <article class="ui-doc">
    <p class="ui-doc-group">{props.group}</p>
    <h1>{props.title}</h1>
    {#if props.lead}<p class="ui-lead">{props.lead}</p>{/if}{#if props.note}<p
        class="ui-doc-note"
      >
        {props.note}
      </p>{/if}{@render draw(props.children)}<Pager
      prev={props.prev}
      next={props.next}
    ></Pager>
  </article>
  {#if headings().length >= 2}<Toc headings={headings()}></Toc>{/if}
</div>
