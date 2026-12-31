import { motionAllowed } from "@risinghq/ui";
import { Button } from "@risinghq/ui/solid/button";
import { CopyButton } from "@risinghq/ui/solid/copy-button";
import { Slider } from "@risinghq/ui/solid/range";
import { Select } from "@risinghq/ui/solid/select";
import { spring } from "@risinghq/ui/spring";
import { Show, createSignal, flush } from "solid-js";

import { EaseGraph } from "../keyframes/ease-graph.tsx";
import { purposes, type Purpose } from "./purposes.ts";

/** How long the example stays at its end before it returns to rest. */
const PAUSE = 700;

const first = purposes.find((purpose) => purpose.value === "land")!;
const bounceOf = ({ curve }: Purpose) => ("bounce" in curve ? curve.bounce : 0);

export default function Picker() {
  const [card, setCard] = createSignal<HTMLDivElement>();
  const [purpose, setPurpose] = createSignal(first);
  const [duration, setDuration] = createSignal(first.duration);
  const [bounce, setBounce] = createSignal(bounceOf(first));

  const isSpring = () => "bounce" in purpose().curve;
  const tuned = () =>
    duration() !== purpose().duration || bounce() !== bounceOf(purpose());

  /** The time and curve as CSS writes them. */
  const timing = () => {
    const { curve } = purpose();
    return "ease" in curve
      ? { duration: duration(), easing: `var(${curve.ease})` }
      : spring({ duration: duration(), bounce: bounce() });
  };

  /** The curve itself, with the theme's value in place of a token. */
  const curve = () => {
    const { curve: chosen } = purpose();
    const el = card();
    if ("bounce" in chosen) return timing().easing;
    return el ? getComputedStyle(el).getPropertyValue(chosen.ease).trim() : "";
  };

  const css = () => {
    const token = `--motion-${purpose().value}`;
    const use = `.card {\n  transition: ${purpose().property} var(${token});\n}`;
    if (!tuned()) return use;

    // Under reduced motion the theme's own token, of 0ms, stays in place.
    const { duration: ms, easing } = timing();
    return `${use}\n\n@media (prefers-reduced-motion: no-preference) {\n  .card {\n    ${token}: ${ms}ms ${easing};\n  }\n}`;
  };

  const play = () => {
    const el = card();
    if (!el) return;
    for (const running of el.getAnimations()) running.cancel();

    const { from, to } = purpose();
    const animation = el.animate([from, to], {
      duration: motionAllowed() ? timing().duration : 0,
      easing: curve(),
      endDelay: PAUSE,
      fill: "both",
    });
    animation.onfinish = () => animation.cancel();
  };

  const choose = (value: string | null) => {
    const chosen = purposes.find((each) => each.value === value);
    if (!chosen) return;
    setPurpose(chosen);
    setDuration(chosen.duration);
    setBounce(bounceOf(chosen));
    flush();
    play();
  };

  return (
    <div class="ui-stack" style={{ width: "100%", "--stack-gap": "1.5rem" }}>
      <Select
        label="What moves?"
        description={purpose().hint}
        options={purposes}
        value={purpose().value}
        onValueChange={choose}
      />

      <div
        class="ui-auto-grid"
        style={{ "--grid-min": "18rem", "align-items": "center" }}
      >
        <div
          style={{
            display: "grid",
            height: "11rem",
            "place-items": "center",
            overflow: "clip",
          }}
        >
          <div
            ref={setCard}
            style={{
              width: "5rem",
              height: "5rem",
              "border-radius": "var(--radius-lg)",
              background: "var(--accent-fill)",
            }}
          />
        </div>
        <EaseGraph easing={curve()} />
      </div>

      <div class="ui-auto-grid" style={{ "--grid-min": "18rem" }}>
        <Slider
          label="Duration"
          min={50}
          max={1000}
          step={10}
          value={duration()}
          onValueChange={setDuration}
          onValueCommit={play}
          format={(ms) => `${ms} ms`}
        />
        <Show when={isSpring()}>
          <Slider
            label="Bounce"
            min={0}
            max={0.8}
            step={0.05}
            value={bounce()}
            onValueChange={setBounce}
            onValueCommit={play}
          />
        </Show>
      </div>

      <div class="ui-cluster">
        <Button onClick={play}>Play</Button>
        <CopyButton text={css()} />
      </div>

      <pre style={{ "white-space": "pre-wrap" }}>
        <code>{css()}</code>
      </pre>
    </div>
  );
}
