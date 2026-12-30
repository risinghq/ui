import { Shot, type ShotStage } from "@risinghq/ui/solid/shot";
import { Walkthrough } from "@risinghq/ui/solid/walkthrough";

import stats from "../../examples/stat.html?raw";
import table from "../../examples/table.html?raw";
import { ae, web } from "./notes.ts";

const film = (stage: ShotStage, label: string) => (
  <Shot stage={stage} role="img" aria-label={label}>
    <div class="ui-stack" innerHTML={stats + table} />
  </Shot>
);

export function ShotWalkthrough() {
  return (
    <Walkthrough
      label="How the cinematic dashboard is built"
      steps={[
        {
          title: "Design the screens",
          text: "The shots are of a real interface, so it starts as a flat design: stat cards and a table of deploys.",
          notes: [
            ae(
              "Assets exported as SVG at 2 to 3 times their size, so they stay sharp when the camera pushes in.",
            ),
            web(
              "The screen is plain HTML and SVG. The browser draws text and vectors again at the size they end up on screen, so a close-up stays sharp with no export at all.",
            ),
          ],
          pill: "Designed!",
          figure: film("flat", "The flat dashboard"),
        },
        {
          title: "Find the angle",
          text: "Tilting the screen away from the camera gives it depth. The angles are tried by eye until the shot looks crisp.",
          notes: [
            ae("A 3D layer with X, Y and Z Orientation, seen by a camera."),
            web(
              "The frame sets a CSS perspective and the screen turns by rotateX, rotateY and rotateZ around the point the shot holds at the centre. Each shot is a pose: that point, three angles and a zoom.",
            ),
          ],
          pill: "Tilted!",
          figure: film("tilt", "The dashboard tilted in 3D"),
        },
        {
          title: "Keep it moving",
          text: "Every shot drifts in one straight line at one speed, and the cut to the next shot keeps that speed, so the whole piece reads as one continuous move.",
          notes: [
            ae(
              "Linear keyframes on position, with the velocity kept the same across scenes.",
            ),
            web(
              "Position is speed times time along one heading, centred so the shot passes its own point halfway through. One shared clock drives every shot on the page and stops when none is visible.",
            ),
          ],
          pill: "Moving!",
          figure: film("drift", "The tilted dashboard drifting past"),
        },
        {
          title: "Pull focus",
          text: "A shallow depth of field keeps one band of the screen sharp and lets the rest fall away, which is what makes it look filmed.",
          notes: [
            ae(
              "The camera's lens blur: Depth of Field on, with Aperture and Focus Distance.",
            ),
            web(
              "A tilted plane gets farther away in a straight line across the screen. Five layers of backdrop blur, each twice the one before, are masked by gradients to the bands of that line where their blur is the right one.",
            ),
          ],
          pill: "Final Result!",
          figure: film(
            "final",
            "A dashboard tilted in 3D, drifting past the camera with a shallow focus",
          ),
        },
      ]}
    />
  );
}
