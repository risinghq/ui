import {
  clip,
  curve,
  lathe,
  model,
  part,
  place,
  plate,
  surface,
  turn,
} from "@risinghq/ui/space";

const paint = surface("laminate", { color: "#e8e2d4" });
const brass = surface("steel", { color: "#c9a15a" });

const outline = curve([
  [0.05, -0.06],
  [0.5, -0.24],
  [0.95, -0.12],
  [0.95, 0.16],
  [0.5, 0.18],
  [0.05, 0.06],
]);
const blade = plate(outline, 0.02, 0.005);

function bladeAt(angle = 0) {
  const pitch = Math.PI / 2 - 0.35;
  const pitched = place(part(blade, brass), [0, 0, 0], [pitch, 0, 0]);
  return place(model({ pitched }), [0, 0, 0], [0, 0, angle]);
}

const hub = lathe([
  [0, -0.1],
  [0.14, -0.1],
  [0.14, 0.06],
  [0.08, 0.12],
  [0, 0.12],
]);
const rotor = model({
  hub: place(part(hub, brass), [0, 0, 0], [Math.PI / 2, 0, 0]),
  first: bladeAt(0),
  second: bladeAt((Math.PI * 2) / 3),
  third: bladeAt((Math.PI * 4) / 3),
});

const stand = lathe([
  [0, -1.5],
  [0.55, -1.5],
  [0.55, -1.42],
  [0.06, -1.34],
  [0.06, 0.05],
  [0, 0.05],
]);

export default model({
  stand: place(part(stand, paint), [0, 0, -0.16]),
  rotor,
});

export const motion = clip("spin", [
  turn(rotor, "z", [
    [0, 0],
    [2, 360],
  ]),
]);
