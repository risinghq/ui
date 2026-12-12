<!-- Colour roles as swatches, each painted from its custom property. -->
<script lang="ts">
  let { roles }: { roles: string[] } = $props();
</script>

<ul class="swatches">
  {#each roles as role (role)}
    <li style:--swatch={`var(--${role})`}><code>{role}</code></li>
  {/each}
</ul>
