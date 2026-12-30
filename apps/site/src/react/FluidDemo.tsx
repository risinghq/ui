import { Fluid } from "@risinghq/ui/react/fluid";
import { useState } from "react";

/** A fluid gradient whose phrase follows a React state. */
export default function FluidDemo() {
  const [phrase, setPhrase] = useState("Built once, used in React");
  return (
    <>
      <div className="ui-demo-stage">
        <Fluid
          phrase={phrase}
          aria-label="A fluid gradient behind the phrase"
        />
      </div>
      <input
        data-slot="input"
        aria-label="Phrase"
        maxLength={60}
        value={phrase}
        onChange={(e) => setPhrase(e.target.value)}
      />
    </>
  );
}
