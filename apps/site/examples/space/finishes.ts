import { model, part, place, surface } from "@risinghq/ui/space";
import { SphereGeometry } from "three";

const ball = new SphereGeometry(0.5, 64, 48);

const laminate = surface("laminate", { color: "#b5532f" });
const steel = surface("steel");
const brushed = surface("steel", {
  color: "#c9a15a",
  detail: { pattern: "brush", repeat: [3, 2] },
});
const canvas = surface("canvas", {
  color: "#4d6b57",
  detail: { pattern: "weave", repeat: [6, 4], strength: 0.01 },
});

export default model({
  laminate: place(part(ball, laminate), [-0.55, 0.55, 0]),
  steel: place(part(ball, steel), [0.55, 0.55, 0]),
  brushed: place(part(ball, brushed), [-0.55, -0.55, 0]),
  canvas: place(part(ball, canvas), [0.55, -0.55, 0]),
});
