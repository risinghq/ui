<script lang="ts">
  import type { Attrs } from "../types.ts";

  let {
    span,
    rows,
    children,
    ...rest
  }: Attrs & { span?: 2 | 3 | 4 | 6; rows?: 1 | 2 } = $props();
</script>

<div
  {...rest}
  data-span={span === 2 ? undefined : span}
  data-rows={rows === 2 ? 2 : undefined}
>
  {@render children?.()}
</div>
