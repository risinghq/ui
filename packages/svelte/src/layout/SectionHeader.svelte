<!-- The page header's shape one level down, with an h2. -->
<script lang="ts">
  import Header, { type HeaderProps } from "./Header.svelte";

  let { class: cls, ...rest }: HeaderProps = $props();
</script>

<Header {...rest} heading="h2" class={["section-header", cls]} />
