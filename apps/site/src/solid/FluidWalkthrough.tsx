import { Fluid } from "@risinghq/ui/solid/fluid";
import { Walkthrough } from "@risinghq/ui/solid/walkthrough";

import { ae, web } from "./notes.ts";

// The figures follow only the typing caret; the playground above follows the
// pointer.
export function FluidWalkthrough() {
  return (
    <Walkthrough
      label="How the fluid background is built"
      steps={[
        {
          title: "Four colours",
          text: "The base is a soft field of pale blues and whites with no hard edges. Four colours, each pinned to a point, blend into each other.",
          notes: [
            ae("A solid with 4-Color Gradient, blend at 100."),
            web(
              "A fragment shader weighs each colour by the inverse square of its distance to the pixel. The four points drift on slow sine paths, so the field is never still.",
            ),
          ],
          pill: "Gradient in!",
          figure: (
            <Fluid
              stage="gradient"
              pointer={false}
              aria-label="The four-colour gradient"
            />
          ),
        },
        {
          title: "Twist it",
          text: "A plain gradient reads as flat. Displacing it with turbulence curls the colours into the swirls that make it look like liquid.",
          notes: [
            ae(
              "Turbulent Displace set to Twist, amount 280, with Evolution keyframed.",
            ),
            web(
              "Domain warping: noise offsets the coordinates that a second noise reads, and that result offsets the gradient's lookup. Time slides both noises, which plays the part of Evolution.",
            ),
          ],
          pill: "Twisted!",
          figure: (
            <Fluid
              stage="twist"
              pointer={false}
              aria-label="The gradient after the twist"
            />
          ),
        },
        {
          title: "Type the text",
          text: "A line types itself out, one letter at a time, with a caret at the end. The caret is what the ripple will follow.",
          notes: [
            ae("A text layer with a Typewriter animator."),
            web(
              "Draw the typed part into a 2D canvas and upload it as a texture each frame. The layout comes from the whole phrase, so lines do not jump while it types, and the draw returns where the caret is.",
            ),
          ],
          pill: "Typed!",
          figure: (
            <Fluid
              stage="text"
              pointer={false}
              aria-label="The typed text over the fluid"
            />
          ),
        },
        {
          title: "Draw the ripple",
          text: "In a second composition, a ring sits on the caret. White is high water and black is flat, so this map is the shape of the surface.",
          notes: [
            ae(
              "An ellipse shape layer with Fast Box Blur and a light Turbulent Displace, parented to the caret.",
            ),
            web(
              "A height function: two Gaussian rings around the ripple's centre, their edges shaken by noise. The centre eases toward the caret every frame.",
            ),
          ],
          pill: "Ripple comp!",
          figure: (
            <Fluid
              stage="ring"
              pointer={false}
              aria-label="The ripple height map around the caret"
            />
          ),
        },
        {
          title: "Refract through it",
          text: "Light through a curved water surface bends, so whatever lies under the ring shifts. The steeper the surface, the further it shifts.",
          notes: [
            ae(
              "An adjustment layer with Caustics, the ripple comp as the water surface, wave height 0.41, refractive index 1.34.",
            ),
            web(
              "Take the height map's slope by finite differences and read the gradient and text from a point moved against it. The shift scales with wave height and with 1 − 1/n, the bend for index n.",
            ),
          ],
          pill: "Refracted!",
          figure: (
            <Fluid
              stage="refract"
              pointer={false}
              aria-label="The fluid and text bent through the ripple"
            />
          ),
        },
        {
          title: "Light the surface",
          text: "Shading gives the ripple its glassy edge: one side catches the light and a thin highlight runs along the crest.",
          notes: [
            ae(
              "Caustics lighting from the comp light, ambient 0.73, surface opacity 0.",
            ),
            web(
              "Build a normal from the same slope. Diffuse light on top of 0.73 ambient, plus a sharp specular term, gives the final frame.",
            ),
          ],
          pill: "Final Result!",
          figure: (
            <Fluid
              stage="final"
              pointer={false}
              aria-label="The lit, refracted result"
            />
          ),
        },
      ]}
    />
  );
}
