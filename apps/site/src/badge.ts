import { box, drag, label, model, place, space } from "@risinghq/ui/space";
import { Vector3 } from "three";

function print() {
  const canvas = document.createElement("canvas");
  canvas.width = 720;
  canvas.height = 960;
  const ink = canvas.getContext("2d")!;
  ink.fillStyle = "#141922";
  ink.font = "bold 44px Arial";
  ink.fillText("FORM", 36, 76);
  ink.font = "32px monospace";
  ink.fillText("Nº 0037", 538, 74);
  ink.fillRect(36, 100, 648, 4);

  ink.save();
  ink.translate(360, 410);
  ink.lineWidth = 7;
  ink.strokeStyle = "#141922";
  for (let i = 0; i < 40; i++) {
    ink.rotate(Math.PI / 20);
    ink.beginPath();
    ink.ellipse(76, 0, 190, 78, 0, 0, 2 * Math.PI);
    ink.stroke();
  }
  ink.restore();

  ink.fillRect(36, 720, 648, 4);
  ink.font = "bold 132px Arial";
  ink.fillText("STUDIO", 28, 856);
  ink.font = "32px monospace";
  ink.fillText("ALL ACCESS      •      2026", 36, 920);
  return canvas;
}

const colours = [0xffca32, 0xff6948, 0xa9cee8];
const canvas = document.querySelector("canvas")!;
const viewer = space(canvas);
if (viewer) start(viewer);
else {
  const artwork = print();
  canvas.width = 1200;
  canvas.height = 1200;
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#ffca32";
  context.fillRect(240, 120, 720, 960);
  context.drawImage(artwork, 240, 120);
  canvas.style.objectFit = "contain";
  document.querySelector("article p")!.textContent =
    "Enable WebGL 2 to move the pass.";
  document.querySelector("nav")!.hidden = true;
  document.querySelector("footer span")!.remove();
}

function start(view: NonNullable<typeof viewer>) {
  const pass = model({
    body: box([3, 4, 0.14], colours[0], 0.07),
    artwork: place(label([3, 4], print()), [0, 0, 0.072]),
    clip: place(box([0.58, 0.46, 0.29], 0x373b42, 0.06), [0, 2.04, 0]),
    stud: place(box([0.27, 0.09, 0.02], 0xb7b9be), [0, 2.04, 0.15]),
  });
  const strap = box([0.38, 1, 0.055], 0x324dd9);
  view.show(model({ pass, strap }));
  view.controls.enablePan = false;
  view.controls.enableZoom = false;

  const anchor = new Vector3(0, 6, 0);
  const joint = new Vector3();
  const up = new Vector3(0, 1, 0);
  const direction = new Vector3();
  const velocity = new Vector3();
  let animation = 0;

  function pose() {
    pass.rotation.z = Math.atan2(pass.position.x, anchor.y - pass.position.y);
    joint.set(0, 2.16, 0).applyQuaternion(pass.quaternion).add(pass.position);
    strap.position.lerpVectors(joint, anchor, 0.5);
    direction.subVectors(anchor, joint).normalize();
    strap.quaternion.setFromUnitVectors(up, direction);
    strap.scale.y = joint.distanceTo(anchor);
    view.render();
  }

  function stop() {
    cancelAnimationFrame(animation);
    velocity.setScalar(0);
  }

  function reset() {
    stop();
    view.frame(7, [0, 0.6, 0], [0, 0, 1]);
    pass.position.setScalar(0);
    pose();
  }

  function swing() {
    stop();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      reset();
      return;
    }

    let last = performance.now();
    function step(now: number) {
      const dt = Math.min((now - last) / 1000, 0.033);
      last = now;
      velocity
        .addScaledVector(pass.position, -42 * dt)
        .multiplyScalar(Math.exp(-4.6 * dt));
      pass.position.addScaledVector(velocity, dt);
      if (pass.position.lengthSq() + velocity.lengthSq() < 0.0001) {
        pass.position.setScalar(0);
      } else {
        animation = requestAnimationFrame(step);
      }
      pose();
    }
    animation = requestAnimationFrame(step);
  }

  drag(
    canvas,
    view.camera,
    pass,
    (position) => {
      stop();
      pass.position.copy(position).clampLength(0, 2.6);
      pose();
    },
    swing,
  );

  let colour = 0;
  document.querySelector("#colour")!.addEventListener("click", () => {
    colour = (colour + 1) % colours.length;
    pass.parts.body.material.color.set(colours[colour]);
    view.render();
  });
  document.querySelector("#swing")!.addEventListener("click", () => {
    pass.position.set(1.65, 0.35, 0);
    swing();
  });
  document.querySelector("#reset")!.addEventListener("click", reset);
  reset();
}
