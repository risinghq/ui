import { Show, createSignal } from "solid-js";

import { Button, LinkButton, TextButton } from "../../src/button.tsx";
import { CopyButton } from "../../src/copy-button.tsx";

export const Copying = () => <CopyButton text="bun add" />;

/** A form whose submit button works until "Finish" is pressed. */
export function Working() {
  const [log, setLog] = createSignal<string[]>([]);
  const [finish, setFinish] = createSignal<{ run: () => void }>();
  const note = (line: string) => setLog((lines) => [...lines, line]);

  function save() {
    note("saved");
    return new Promise<void>((resolve) => {
      setFinish({ run: resolve });
    });
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        note("sent");
      }}
    >
      <Button type="submit" pendingLabel="Still saving" onClick={save}>
        Save
      </Button>
      <button type="button" onClick={() => finish()?.run()}>
        Finish
      </button>
      <output>{log().join()}</output>
    </form>
  );
}

export function Failing() {
  return (
    <Button onClick={() => Promise.reject(new Error("offline"))}>Save</Button>
  );
}

export function Resting() {
  const [presses, setPresses] = createSignal(0);
  const press = () => setPresses((count) => count + 1);
  return (
    <div onClick={press}>
      <Button disabled>Native</Button>
      <Button disabled focusableWhenDisabled onClick={press}>
        Focusable
      </Button>
      <Button pending>Sending</Button>
      <output>{presses()}</output>
    </div>
  );
}

/** The looks, and a button that goes away while it works. */
export function Looks() {
  const [shown, setShown] = createSignal(true);
  return (
    <>
      <Button variant="primary" size="lg" aria-label="Big">
        +
      </Button>
      <Button variant="secondary" size="md">
        Plain
      </Button>
      <TextButton onClick={() => setShown(false)}>Hide</TextButton>
      <LinkButton href="#there" variant="ghost">
        Go
      </LinkButton>
      <LinkButton>Nowhere</LinkButton>
      <Show when={shown()}>
        <Button pendingLabel="Never said" onClick={() => new Promise(() => {})}>
          Wait
        </Button>
      </Show>
    </>
  );
}
