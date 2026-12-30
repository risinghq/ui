import "@risinghq/ui/theme/code.css";
import "@risinghq/ui/theme/model-editor.css";
import { highlight } from "@risinghq/ui/highlight";
import { Button } from "@risinghq/ui/solid/button";
import { CopyButton } from "@risinghq/ui/solid/docs";
import { glb, model, space, studio } from "@risinghq/ui/space";
import { createMemo, createSignal, For, onSettled } from "solid-js";

import { save } from "../save.ts";
import { run, type Built } from "../space/run.ts";

const SOURCES = import.meta.glob<string>("../../examples/space/*.ts", {
  query: "?raw",
  import: "default",
  eager: true,
});
const TYPING_PAUSE = 250;
const FRONT: [number, number, number] = [0.6, 0.45, 1];

const message = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

/** A model over the module that builds it. An edit rebuilds the model. */
export function ModelEditor(props: { name: string; label: string }) {
  const original = () =>
    SOURCES[`../../examples/space/${props.name}.ts`].trimEnd();
  const [code, setCode] = createSignal(original());
  const [problem, setProblem] = createSignal("");
  const lines = createMemo(() => highlight(code(), "ts"));

  let canvas: HTMLCanvasElement | undefined;
  let view: ReturnType<typeof space> = null;
  let built: Built | undefined;
  let typing = 0;

  function build(source: string) {
    if (!view) return;
    try {
      built = run(source);
      view.show(model({ [props.name]: built.model }));
      view.fit();
      if (built.motion) view.play(built.motion, { loop: true });
      setProblem("");
    } catch (error) {
      setProblem(message(error));
    }
  }

  function edit(source: string) {
    setCode(source);
    clearTimeout(typing);
    typing = window.setTimeout(() => build(source), TYPING_PAUSE);
  }

  function reset() {
    clearTimeout(typing);
    setCode(original());
    build(original());
    view?.fit(FRONT);
  }

  async function download() {
    if (!built) return;
    try {
      const clips = built.motion ? [built.motion] : [];
      save(await glb(built.model, clips), `${props.name}.glb`);
    } catch (error) {
      setProblem(message(error));
    }
  }

  onSettled(() => {
    if (!canvas) return undefined;
    view = space(canvas, { fov: 28, lighting: studio() });
    if (!view) {
      setProblem("Open this page in a browser with WebGL 2 enabled.");
      return undefined;
    }

    // The page scrolls under the model: a wheel or a vertical swipe is not for the camera.
    view.controls.enableZoom = false;
    view.controls.enablePan = false;
    canvas.style.touchAction = "pan-y";
    build(original());
    view.fit(FRONT);

    return () => {
      clearTimeout(typing);
      view?.destroy();
    };
  });

  return (
    <div class="ui-model-editor">
      <canvas
        ref={(element) => (canvas = element)}
        role="img"
        aria-label={props.label}
      />
      <div class="ui-model-editor-bar">
        <span>{props.name}.ts</span>
        <Button variant="ghost" size="sm" onClick={reset}>
          Reset
        </Button>
        <CopyButton text={code()} />
        <Button variant="ghost" size="sm" onClick={download}>
          Download GLB
        </Button>
      </div>
      <p class="ui-model-editor-problem" role="status">
        {problem()}
      </p>
      <div class="ui-model-editor-code">
        <div>
          <pre aria-hidden="true">
            <For each={lines()}>
              {(line) => (
                <>
                  <For each={line}>
                    {(token) => (
                      <span data-token={token.kind}>{token.text}</span>
                    )}
                  </For>
                  {"\n"}
                </>
              )}
            </For>
          </pre>
          <textarea
            aria-label={`Code of ${props.name}.ts`}
            spellcheck={false}
            autocapitalize="off"
            autocomplete="off"
            value={code()}
            onInput={(event) => edit(event.currentTarget.value)}
          />
        </div>
      </div>
    </div>
  );
}
