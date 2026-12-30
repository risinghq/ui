import { part, surface, sweep } from "@risinghq/ui/space";
import { Vector3 } from "three";

const coils = 6;
const steps = coils * 48;

const wire = Array.from({ length: steps + 1 }, (_, i) => {
  const angle = (i / 48) * Math.PI * 2;
  const height = (i / steps) * 2;
  const isEnd = i === 0 || i === steps;
  return {
    center: new Vector3(Math.cos(angle) * 0.5, height, Math.sin(angle) * 0.5),
    radius: isEnd ? 0 : 0.06,
  };
});

export default part(sweep([wire], 16), surface("steel"));
