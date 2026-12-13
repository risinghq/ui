import { Demo } from "@risinghq/ui/solid/docs";
import { Meter, Progress, Slider } from "@risinghq/ui/solid/range";

export function Ranges() {
  return (
    <Demo title="Slider, progress and meter">
      <Slider label="Volume" defaultValue={40} />
      <Progress label="Exporting" value={60} />
      <Meter label="Storage used" value={68} />
    </Demo>
  );
}
