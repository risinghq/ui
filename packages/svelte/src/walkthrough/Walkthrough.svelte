<!-- A scroll-told breakdown: numbered steps beside a sticky stage that shows
  each step's figure. -->
<script lang="ts" module>
  import type { Child } from "../types.ts";

  export type WalkthroughNote = {
    /** The note's lead, such as the tool it applies to. */
    label: string;
    text: Child;
    /** Marks the note with the accent colour. */
    accent?: boolean;
  };

  export type WalkthroughStep = {
    title: string;
    /** What the step does, in a sentence or two. */
    text: Child;
    /** Short asides beneath the text. */
    notes?: WalkthroughNote[];
    /** The step's figure. Two or more children lay out in a two-column grid. */
    figure: Child;
    /** The caption that pops over the stage when the figure shows. */
    pill?: string;
  };

  export type WalkthroughProps = {
    /** Names the walkthrough. */
    label: string;
    steps: WalkthroughStep[];
  };
</script>

<script lang="ts">
  import "@risinghq/ui/theme/components.css";
  import { walkthrough } from "@risinghq/ui/walkthrough";
  import type { Attachment } from "svelte/attachments";

  import Content from "../shared/Content.svelte";

  let { label, steps }: WalkthroughProps = $props();

  const number = (i: number) => String(i + 1).padStart(2, "0");

  // walkthrough() reads the figures once, so a new step count re-attaches it.
  const attach = $derived.by((): Attachment<HTMLElement> => {
    void steps.length;
    return (el) => walkthrough(el);
  });
</script>

<section {@attach attach} data-slot="walkthrough" aria-label={label}>
  <ol data-slot="walkthrough-steps">
    {#each steps as step, i (step.title)}
      <li data-slot="walkthrough-step">
        <span data-slot="walkthrough-number">{number(i)}</span>
        <h3>{step.title}</h3>
        <p><Content value={step.text} /></p>
        {#each step.notes ?? [] as note (note.label)}
          <p data-slot="walkthrough-note" data-accent={note.accent ? "" : undefined}>
            <b>{note.label}</b> <Content value={note.text} />
          </p>
        {/each}
      </li>
    {/each}
  </ol>
  <div data-slot="walkthrough-stage">
    <div data-slot="walkthrough-frame">
      {#each steps as step (step.title)}
        <figure data-slot="walkthrough-figure" data-pill={step.pill}><Content value={step.figure} /></figure>
      {/each}
      <canvas data-slot="walkthrough-wipe" aria-hidden="true"></canvas>
      {#if steps.some((s) => s.pill)}<p data-slot="walkthrough-pill" aria-hidden="true"></p>{/if}
    </div>
  </div>
</section>
