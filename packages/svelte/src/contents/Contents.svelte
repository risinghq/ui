<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/contents.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { contents } from "@risinghq/ui/contents";

  import { createSignal, createEffect, ref } from "../part.ts";
  import { useWords } from "../words.ts";
  import type { ContentsProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/contents.css";

  const props: ContentsProps = $props();

  const words = useWords();
  const label = () => props.label ?? words.onThisPage;
  const [nav, setNav] = createSignal<HTMLElement>();
  // contents() reads the links once, so it starts again when they change.
  createEffect(
    () => [nav(), props.items.map((item) => item.href).join(" ")] as const,
    ([el]) => (el ? contents(el) : undefined),
  );
</script>

<nav
  data-slot="contents"
  class={props.class}
  aria-label={label()}
  {@attach ref(setNav)}
>
  <p>{label()}</p>
  <ul>
    {#each props.items as item (item)}<li
        data-level={item.level === 3 ? "3" : undefined}
      >
        <a href={item.href}>{item.label}</a>
      </li>{/each}
  </ul>
</nav>
