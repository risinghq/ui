import { WallCalendar } from "@risinghq/ui/solid/wall-calendar";

import { FigmaMark, SpotifyMark } from "./marks.tsx";

const marks = [
  {
    date: "2026-12-04",
    label: "Spotify, paid",
    icon: () => <SpotifyMark />,
    done: true,
  },
  { date: "2026-12-22", label: "Figma", icon: () => <FigmaMark /> },
];

export default function Basic() {
  return (
    <WallCalendar
      label="Payments"
      defaultMonth="2026-12"
      today="2026-12-17"
      weekStartsOn={1}
      marks={marks}
    />
  );
}
