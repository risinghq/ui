<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/listen-button.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { withBound } from "../part.ts";
  import { useWords } from "../words.ts";
  import Cross from "./Cross.svelte";
  import Microphone from "./Microphone.svelte";
  import { DASHES, type ListenButtonProps } from "./shared.ts";

  import "@risinghq/ui/theme/listen-button.css";

  let {
    listening: boundListening = $bindable(),
    onListeningChange: tellListening,
    ...given
  }: ListenButtonProps = $props();
  const partProps = withBound<ListenButtonProps>(given, {
    listening: {
      get: () => boundListening,
      set: (next) => (boundListening = next),
      tell: () => tellListening,
    },
  });

  const words = useWords();
  const label = () => partProps.label ?? words.listen;
</script>

<button
  type="button"
  data-slot="listen-button"
  class={partProps.class}
  aria-label={label()}
  aria-pressed={partProps.listening ? "true" : "false"}
  disabled={partProps.disabled}
  onclick={() => partProps.onListeningChange(!partProps.listening)}
  ><svg
    data-slot="listen-button-ring"
    viewBox="-69 -69 138 138"
    aria-hidden="true"
    >{#each DASHES as index}<path
        pathLength="45"
        d="M0-64.4A64.4 64.4 0 0 1 45.54-45.54"
        transform={`rotate(${index * 45 + 90})`}
        style:--index={index}
      ></path>{/each}</svg
  ><span data-slot="listen-button-disc"></span><span
    data-slot="listen-button-icon"
    data-of="rest"
    aria-hidden="true"
    >{#if partProps.icon}{const icon = $derived(partProps.icon!)}{@render draw(
        icon,
      )}{:else}<Microphone></Microphone>{/if}</span
  ><span data-slot="listen-button-icon" data-of="stop" aria-hidden="true"
    >{#if partProps.stopIcon}{const stopIcon = $derived(
        partProps.stopIcon!,
      )}{@render draw(stopIcon)}{:else}<Cross></Cross>{/if}</span
  ></button
>
