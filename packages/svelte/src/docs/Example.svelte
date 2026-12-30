<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/docs.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A live preview over the source that draws it.
-->
<script lang="ts">
  import { OPEN_LINES, type ExampleProps } from "./shared.ts";

  import "@risinghq/ui/theme/components.css";
  import "@risinghq/ui/theme/docs.css";

  const props: ExampleProps = $props();

  const open = () => props.code.split("\n").length <= OPEN_LINES;
</script>

<div class="example">
  {#if props.html}{@const html = props.html!}
    <div class="example-preview">{@html html}</div>{:else}<div
      class="example-bar"
    >
      <span>{props.src}</span><a href={props.src}>Open full page</a>
    </div>
    <div class="example-viewport">
      <iframe
        class="example-frame"
        src={props.src}
        title={props.title}
        loading="lazy"
      ></iframe>
    </div>{/if}
  <details class="example-code" open={open()}>
    <summary><span>{props.file ?? "Code"}</span></summary>
    <pre tabindex="0"><code>{props.code}</code></pre>
  </details>
</div>
