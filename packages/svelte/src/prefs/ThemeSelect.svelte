<script lang="ts">
  import { getTheme, setTheme, THEMES } from "@risinghq/ui/theme/prefs";

  import PrefSelect from "./PrefSelect.svelte";
</script>

<PrefSelect
  label="Theme"
  class="prefs-select"
  values={THEMES}
  read={getTheme}
  write={setTheme}
  fallback="rising"
/>
