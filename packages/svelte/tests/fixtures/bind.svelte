<script lang="ts">
  import { TextField } from "@risinghq/ui/svelte/field";
  import { Dialog } from "@risinghq/ui/svelte/overlay";
  import { PillSlider } from "@risinghq/ui/svelte/pill-slider";

  let isOpen = $state(false);
  let name = $state("Ana");
  let level = $state(20);

  function setAll() {
    isOpen = true;
    name = "Eva";
    level = 60;
  }
</script>

<TextField label="Name" bind:value={name} />
<PillSlider label="Level" bind:value={level} />
<Dialog bind:open={isOpen} title="Rename">Pick a new name.</Dialog>

<!-- A field whose owner turns each change down. -->
<TextField
  label="Locked"
  value="fixed"
  onValueChange={(_, details) => details.cancel()}
/>

<output>{isOpen} {name} {level}</output>
<button onclick={setAll}>Set</button>
