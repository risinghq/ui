import {
  model,
  part,
  place,
  plate,
  rounded,
  surface,
} from "@risinghq/ui/space";

const steel = surface("steel", {
  detail: { pattern: "brush", repeat: [2, 2] },
});

const sheet = plate(rounded(2, 1, 0.16), 0.1, 0.02, [
  rounded(0.24, 0.24, 0.12, [-0.6, 0]),
  rounded(0.24, 0.24, 0.12, [0.6, 0]),
]);

export default model({
  foot: part(sheet, steel),
  back: place(part(sheet, steel), [0, 0.5, -0.5], [Math.PI / 2, 0, 0]),
});
