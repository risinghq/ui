<script lang="ts">
  import { STAGES } from "@risinghq/ui/fluid";
  import { Fluid, type FluidStage } from "@risinghq/ui-svelte/fluid";

  import { USAGE } from "./usage.ts";

  let phrase = $state("Built once, used in Svelte");
  let stage = $state<FluidStage>("final");
  let wave = $state(0.41);
</script>

<header class="hero fluid-hero">
  <Fluid
    {phrase}
    {stage}
    {wave}
    aria-label="A pale fluid gradient with a ripple that follows the typed text"
  />
  <div class="hero-title">
    <p class="tag"><span class="badge">Svelte</span> @risinghq/ui-svelte</p>
    <h1>Fluid</h1>
  </div>
  <a class="home" href="/">All experiments</a>
</header>

<nav class="controls" aria-label="Settings">
  <label class="field">
    Text
    <input class="text" maxlength="60" bind:value={phrase} />
  </label>
  <label class="field">
    Stage
    <select class="text" bind:value={stage}>
      {#each STAGES as s (s)}
        <option>{s}</option>
      {/each}
    </select>
  </label>
  <label class="field">
    Wave height
    <input type="range" min="0" max="1" step="0.01" bind:value={wave} />
    <output>{wave.toFixed(2)}</output>
  </label>
</nav>

<main class="usage page prose" data-width="narrow">
  <h2>Use it</h2>
  <p>
    Props named after the scene's options drive it; every other prop goes to
    the canvas. The scene pauses off screen, holds a still frame under reduced
    motion, and shares one WebGL context with every other scene on the page.
  </p>
  <!-- A region that scrolls must take keyboard focus (axe
       scrollable-region-focusable). -->
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <pre tabindex="0"><code>{USAGE}</code></pre>
</main>
