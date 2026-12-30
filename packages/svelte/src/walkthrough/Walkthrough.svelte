<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/walkthrough.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { walkthrough } from "@risinghq/ui/walkthrough";

  import { draw } from "../Draw.svelte";
  import { createMemo, createSignal, createEffect, ref } from "../part.ts";
  import { number, type WalkthroughProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/walkthrough.css";

  const props: WalkthroughProps = $props();

  // An inline steps array is a getter that builds its figures again on every
  // read, so it is read once.
  const steps = createMemo(() => props.steps);
  const [root, setRoot] = createSignal<HTMLElement>();
  createEffect(root, (el) => (el ? walkthrough(el) : undefined));
</script>

<section
  data-slot="walkthrough"
  aria-label={props.label}
  {@attach ref(setRoot)}
>
  <ol data-slot="walkthrough-steps">
    {#each steps() as step, i (step)}<li data-slot="walkthrough-step">
        <span data-slot="walkthrough-number">{number(i)}</span>
        <h3>{step.title}</h3>
        <p>{@render draw(step.text)}</p>
        {#each step.notes ?? [] as note (note)}<p
            data-slot="walkthrough-note"
            data-accent={note.accent ? "" : undefined}
          >
            <b>{note.label}</b>
            {@render draw(note.text)}
          </p>{/each}
      </li>{/each}
  </ol>
  <div data-slot="walkthrough-stage">
    <div data-slot="walkthrough-frame">
      {#each steps() as step (step)}<figure
          data-slot="walkthrough-figure"
          data-pill={step.pill}
        >
          {@render draw(step.figure)}
        </figure>{/each}<canvas data-slot="walkthrough-wipe" aria-hidden="true"
      ></canvas>{#if steps().some((s) => s.pill)}<p
          data-slot="walkthrough-pill"
          aria-hidden="true"
        ></p>{/if}
    </div>
  </div>
</section>
