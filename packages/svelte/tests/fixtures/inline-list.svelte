<script lang="ts">
  import { ChipPicker } from "@risinghq/ui/svelte/chip-picker";

  let free = $state(3);

  function takeOne(event: KeyboardEvent) {
    if (event.key === "t") free -= 1;
  }
</script>

<svelte:window onkeydown={takeOne} />

<ChipPicker
  label="Day"
  options={[
    { value: "mon", label: `Mon, ${free} free` },
    { value: "tue", label: "Tue" },
  ]}
/>
