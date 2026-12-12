<script lang="ts">
  import { CONTEXTS, getContext, setContext } from "@risinghq/ui/theme/prefs";

  import PrefSelect from "./PrefSelect.svelte";
</script>

<PrefSelect
  label="Size context"
  class="prefs-select prefs-context"
  values={CONTEXTS}
  read={getContext}
  write={setContext}
  fallback="app"
/>
