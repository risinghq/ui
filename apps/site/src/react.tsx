import { Fluid, type FluidStage } from "@risinghq/ui-react/fluid";
import { STAGES } from "@risinghq/ui/fluid";
import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";

const USAGE = `import { Fluid } from "@risinghq/ui-react/fluid";

<Fluid
  phrase="Hello"
  stage="final"
  wave={0.41}
  ior={1.34}
  className="hero"
  aria-label="A pale fluid gradient"
/>`;

function Demo() {
  const [phrase, setPhrase] = useState("Built once, used in React");
  const [stage, setStage] = useState<FluidStage>("final");
  const [wave, setWave] = useState(0.41);

  return (
    <>
      <header className="hero fluid-hero">
        <Fluid
          phrase={phrase}
          stage={stage}
          wave={wave}
          aria-label="A pale fluid gradient with a ripple that follows the typed text"
        />
        <div className="hero-title">
          <p className="tag">
            <span className="badge">React</span> @risinghq/ui-react
          </p>
          <h1>Fluid</h1>
        </div>
        <a className="home" href="/">
          All experiments
        </a>
      </header>

      <nav className="controls" aria-label="Settings">
        <label className="field">
          Text
          <input
            className="text"
            maxLength={60}
            value={phrase}
            onChange={(e) => setPhrase(e.target.value)}
          />
        </label>
        <label className="field">
          Stage
          <select
            className="text"
            value={stage}
            onChange={(e) => setStage(e.target.value as FluidStage)}
          >
            {STAGES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label className="field">
          Wave height
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={wave}
            onChange={(e) => setWave(Number(e.target.value))}
          />
          <output>{wave.toFixed(2)}</output>
        </label>
      </nav>

      <main className="usage page prose" data-width="narrow">
        <h2>Use it</h2>
        <p>
          Props named after the scene's options drive it; every other prop goes
          to the canvas. The scene pauses off screen, holds a still frame under
          reduced motion, and shares one WebGL context with every other scene on
          the page.
        </p>
        <pre tabIndex={0}>
          <code>{USAGE}</code>
        </pre>
      </main>
    </>
  );
}

const root = document.getElementById("root");
if (root) {
  createRoot(root).render(
    <StrictMode>
      <Demo />
    </StrictMode>,
  );
}
