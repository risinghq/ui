import { STAGES } from "@risinghq/ui/fluid";
import { Fluid, type FluidStage } from "@risinghq/ui/solid/fluid";
import { render } from "@solidjs/web";
import { Errored, For, createSignal } from "solid-js";

const USAGE = `import { Fluid } from "@risinghq/ui/solid/fluid";

<Fluid
  phrase="Hello"
  stage="final"
  wave={0.41}
  ior={1.34}
  class="hero"
  aria-label="A pale fluid gradient"
/>`;

function Demo() {
  const [phrase, setPhrase] = createSignal("Built once, used in Solid");
  const [stage, setStage] = createSignal<FluidStage>("final");
  const [wave, setWave] = createSignal(0.41);

  return (
    <>
      <header class="hero fluid-hero">
        <Fluid
          phrase={phrase()}
          stage={stage()}
          wave={wave()}
          aria-label="A pale fluid gradient with a ripple that follows the typed text"
        />
        <div class="hero-title">
          <p class="tag">
            <span class="badge">Solid</span> @risinghq/ui/solid
          </p>
          <h1>Fluid</h1>
        </div>
        <a class="home" href="/">
          All experiments
        </a>
      </header>

      <nav class="controls" aria-label="Settings">
        <label class="field">
          Text
          <input
            class="text"
            maxlength={60}
            value={phrase()}
            onInput={(e) => setPhrase(e.currentTarget.value)}
          />
        </label>
        <label class="field">
          Stage
          <select
            class="text"
            value={stage()}
            onChange={(e) => setStage(e.currentTarget.value as FluidStage)}
          >
            <For each={STAGES}>{(s) => <option>{s}</option>}</For>
          </select>
        </label>
        <label class="field">
          Wave height
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={wave()}
            onInput={(e) => setWave(Number(e.currentTarget.value))}
          />
          <output>{wave().toFixed(2)}</output>
        </label>
      </nav>

      <main class="usage page prose" data-width="narrow">
        <h2>Use it</h2>
        <p>
          Props named after the scene's options drive it; every other prop goes
          to the canvas. The scene pauses off screen, holds a still frame under
          reduced motion, and shares one WebGL context with every other scene on
          the page.
        </p>
        <pre tabindex={0}>
          <code>{USAGE}</code>
        </pre>
      </main>
    </>
  );
}

const root = document.getElementById("root");
if (root) {
  render(
    () => (
      <Errored fallback={(err) => <p role="alert">{String(err())}</p>}>
        <Demo />
      </Errored>
    ),
    root,
  );
}
