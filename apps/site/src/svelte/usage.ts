// Kept out of Demo.svelte, where a closing script tag would end its script.
export const USAGE = `<script>
  import { Fluid } from "@risinghq/ui-svelte/fluid";
</script>

<Fluid
  phrase="Hello"
  stage="final"
  wave={0.41}
  ior={1.34}
  class="hero"
  aria-label="A pale fluid gradient"
/>`;
