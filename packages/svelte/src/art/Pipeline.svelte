<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/art.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { Icon } from "../icon.ts";
  import { omit } from "../part.ts";
  import type { PipelineProps } from "./shared.ts";

  import "@risinghq/ui/theme/motion.css";
  import "@risinghq/ui/theme/art.css";

  const props: PipelineProps = $props();

  const rest = omit(props, "steps", "feedback");
</script>

<ol
  {...omit(rest, "children")}
  data-slot="pipeline"
  data-feedback={props.feedback ? "" : undefined}
>
  {#each props.steps as step (step)}<li>
      <span data-slot="pipeline-step"
        >{#if step.icon}{const icon = $derived(step.icon!)}<Icon {icon}
          ></Icon>{/if}{step.label}</span
      ><span data-slot="pipeline-arrow"></span><span data-slot="pipeline-riser"
      ></span>
    </li>{/each}
</ol>
