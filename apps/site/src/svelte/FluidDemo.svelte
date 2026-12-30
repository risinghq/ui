<!-- @component A fluid gradient whose phrase follows a variable. -->
<script lang="ts">
  import { Fluid } from "@risinghq/ui/svelte/fluid";

  let phrase = $state("Built once, used in Svelte");
</script>

<div class="ui-demo-stage">
  <Fluid {phrase} aria-label="A fluid gradient behind the phrase" />
</div>
<input
  data-slot="input"
  aria-label="Phrase"
  maxlength={60}
  bind:value={phrase}
/>
