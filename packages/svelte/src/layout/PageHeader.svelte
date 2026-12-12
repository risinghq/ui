<!-- The title block that opens a page, with its actions. -->
<script lang="ts">
  import Header, { type HeaderProps } from "./Header.svelte";

  let { class: cls, ...rest }: HeaderProps & { divided?: boolean } = $props();
</script>

<Header {...rest} heading="h1" class={["page-header", cls]} />
