import { box, hull, model, part, place, surface } from "@risinghq/ui/space";

// Each station is [z, width, height, middle].
const body = hull([
  [-2, 1.1, 0.7, 0.05],
  [-1, 1.4, 0.8],
  [0.6, 1.3, 0.8],
  [1.6, 0.7, 0.7, 0.08],
  [2.3, 0.06, 0.4, 0.24],
]);

const blue = surface("laminate", { color: "#24507a" });
const cream = surface("laminate", { color: "#f1ede2" });

export default model({
  body: part(body, blue),
  cabin: place(box([0.8, 0.6, 1.1], cream, 0.08), [0, 0.65, -0.6]),
});
