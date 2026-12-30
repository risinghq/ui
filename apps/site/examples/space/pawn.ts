import { curve, lathe, part, surface } from "@risinghq/ui/space";

const body = lathe([
  [0, 0],
  [0.62, 0],
  [0.62, 0.16],
  ...curve([
    [0.5, 0.24],
    [0.3, 0.5],
    [0.2, 1.1],
  ]),
  [0.36, 1.16],
  [0.36, 1.24],
  ...curve([
    [0.17, 1.33],
    [0.29, 1.45],
    [0.34, 1.62],
    [0.29, 1.79],
    [0.17, 1.91],
    [0, 1.96],
  ]),
]);

export default part(body, surface("laminate", { color: "#b5532f" }));
