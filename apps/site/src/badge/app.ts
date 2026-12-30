import { drag, glb, model, space, studio } from "@risinghq/ui/space";
import { NeutralToneMapping } from "three";

import { save } from "../save.ts";
import { lanyard } from "./lanyard.ts";
import { badge } from "./pass.ts";
import type { Design } from "./print.ts";

const root = document.querySelector<HTMLElement>(".ui-space-view")!;
const canvas = root.querySelector("canvas")!;
const form = root.querySelector("form")!;
const status = root.querySelector<HTMLElement>("[role=status]")!;
const upload = root.querySelector<HTMLElement>("#upload")!;

const visibleHeight = 4;
let image: ImageBitmap | undefined;

function ownImage() {
  return new FormData(form).get("artwork") === "image";
}

function design(): Design {
  const fields = new FormData(form);
  const text = (name: string) => String(fields.get(name));
  const own = ownImage();
  return {
    name: text("name"),
    event: text("event"),
    artwork: own ? "petals" : text("artwork"),
    image: own ? image : undefined,
    card: text("card"),
    print: text("print"),
  };
}

/** Prints the badge again after each edit in the form. */
function editWith(update: () => void) {
  form.addEventListener("submit", (event) => event.preventDefault());
  form.addEventListener("input", () => {
    upload.hidden = !ownImage();
    update();
  });

  root.querySelector("#file")!.addEventListener("change", async (event) => {
    const [file] = (event.target as HTMLInputElement).files!;
    if (!file) return;
    try {
      image = await createImageBitmap(file);
      status.textContent = "";
      update();
    } catch {
      status.textContent = "That file is not an image. Choose a PNG or JPEG.";
    }
  });
}

async function start() {
  const view = space(canvas, { fov: 25, lighting: studio(1) });
  if (!view) {
    status.textContent = "Open this page in a browser with WebGL 2 enabled.";
    root.querySelector("nav")!.hidden = true;
    return;
  }
  // The card must show the colours the reader picked, and the filmic curve fades them.
  view.renderer.toneMapping = NeutralToneMapping;
  view.renderer.toneMappingExposure = 0.78;

  // A canvas draws with a fallback face until the page has loaded its own.
  await document.fonts.load('600 16px "Geist Variable"');

  const { pass, strap, print } = badge(design(), view.scene.environment);
  view.controls.enabled = false;
  view.show(model({ pass, strap }));

  /** Leaves the left of a wide view to the form. */
  function fit() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    const aspect = width / height;
    const aside = width >= 760 ? -0.17 * visibleHeight * aspect : 0;
    view!.frame(
      visibleHeight * Math.min(1, aspect),
      [aside, -0.1, 0],
      [0, 0, 1],
    );
  }
  new ResizeObserver(fit).observe(canvas);
  fit();

  const motion = lanyard(pass, strap.geometry, view.render);
  drag(canvas, view.camera, pass, motion.move, motion.release);
  canvas.addEventListener("keydown", (event) => {
    if (event.code !== "Space") return;
    event.preventDefault();
    motion.drop();
  });

  editWith(() => {
    print(design());
    view.render();
  });

  root.querySelector("#drop")!.addEventListener("click", motion.drop);
  root.querySelector("#save")!.addEventListener("click", async () => {
    try {
      save(await glb(pass), "badge.glb");
    } catch {
      status.textContent = "The file could not be made. Try again.";
    }
  });

  for (const button of root.querySelectorAll("button")) button.disabled = false;
  motion.drop();
}

void start().catch(() => {
  status.textContent = "The badge could not load. Refresh to try again.";
});
