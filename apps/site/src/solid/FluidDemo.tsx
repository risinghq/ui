import { TextField } from "@risinghq/ui/solid/field";
import { Fluid } from "@risinghq/ui/solid/fluid";
import { createSignal } from "solid-js";

/** A fluid gradient whose phrase follows a signal. */
export function FluidDemo() {
  const [phrase, setPhrase] = createSignal("Built once, used in Solid");
  return (
    <>
      <div class="ui-demo-stage">
        <Fluid
          phrase={phrase()}
          aria-label="A fluid gradient behind the phrase"
        />
      </div>
      <TextField
        aria-label="Phrase"
        maxlength={60}
        value={phrase()}
        onValueChange={setPhrase}
      />
    </>
  );
}
