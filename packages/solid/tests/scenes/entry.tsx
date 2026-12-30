import { createSignal } from "solid-js";

import { FileDrop } from "../../src/file-drop.tsx";
import { NumberField } from "../../src/number-field.tsx";
import { OtpField } from "../../src/otp-field.tsx";
import { PasswordField } from "../../src/password-field.tsx";
import { Meter, Progress, Slider } from "../../src/range.tsx";

const SIZES = ["Small", "Medium", "Large"];

/** Two sliders in a form, one of them held by an owner who refuses. */
export function Sliding() {
  const [log, setLog] = createSignal("");
  const note = (text: string) => setLog((all) => `${all}${text},`);
  return (
    <form>
      <Slider
        label="Size"
        name="size"
        max={2}
        defaultValue={1}
        format={(size) => SIZES[size]!}
        onValueChange={(size) => note(`to ${size}`)}
        onValueCommit={(size) => note(`at ${size}`)}
      />
      <Slider
        label="Held"
        value={0.25}
        max={1}
        step={0.05}
        format={{ style: "percent" }}
        onValueChange={(share) => note(`asked ${share}`)}
      />
      <button type="reset">Reset</button>
      <p id="log">{log()}</p>
    </form>
  );
}

/** Bars whose values are inside, outside and unknown. */
export function Reading() {
  return (
    <main>
      <Progress label="Export" value={62.4} />
      <Progress label="Connecting" value={null} hideLabel />
      <Meter label="Seats" min={10} max={20} value={15} />
    </main>
  );
}

/** A counted number, a price in its currency and a label that is a dial. */
export function Counting() {
  const [log, setLog] = createSignal("");
  const note = (text: string) => setLog((all) => `${all}${text},`);
  return (
    <form>
      <NumberField
        label="Guests"
        name="guests"
        min={1}
        max={12}
        defaultValue={2}
        onValueChange={(guests) => note(`to ${guests}`)}
        onValueCommit={(guests) => note(`at ${guests}`)}
      />
      <NumberField
        label="Price"
        name="price"
        step={5}
        defaultValue={1200}
        format={{ style: "currency", currency: "USD" }}
      />
      <NumberField
        label="Opacity"
        scrub
        steppers={false}
        defaultValue={50}
        max={100}
      />
      <button type="reset">Reset</button>
      <button type="button" onClick={() => note("redraw")}>
        Redraw
      </button>
      <p id="log">{log()}</p>
    </form>
  );
}

/** A code of six digits. */
export function Coding() {
  const [log, setLog] = createSignal("");
  return (
    <form>
      <OtpField
        label="Code"
        name="code"
        onValueCommit={(code) => setLog(`whole ${code}`)}
      />
      <button type="reset">Reset</button>
      <p id="log">{log()}</p>
    </form>
  );
}

/** A password in a form that stays on its page. */
export function Hiding() {
  return (
    <form onSubmit={(event) => event.preventDefault()}>
      <PasswordField label="Password" name="password" />
      <button type="submit">Sign in</button>
    </form>
  );
}

/** Text files of at most ten bytes. */
export function Dropping() {
  const [log, setLog] = createSignal("");
  return (
    <form>
      <FileDrop
        label="Notes"
        name="notes"
        multiple
        accept={[".txt"]}
        maxSize={10}
        onReject={(refused) =>
          setLog(
            refused.map((each) => `${each.file.name} ${each.reason}`).join(","),
          )
        }
      />
      <button type="reset">Reset</button>
      <p id="log">{log()}</p>
    </form>
  );
}
